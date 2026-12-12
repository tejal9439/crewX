from django.db import transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import Skill, User
from apps.competitions.models import Competition
from apps.notifications.services import create_notification
from .models import Team, TeamMember, TeamRequest, TeamRole


def validate_team_quota(team: Team, candidate_user: User | None = None) -> dict:
    """
    Validate a team's roster (and optional candidate addition) against the
    competition's quota_rules and team_size_min/max.
    """
    comp = team.competition
    rules = comp.quota_rules or {}
    max_members = int(rules.get('team_size') or comp.team_size_max or 6)
    min_members = int(rules.get('team_size') or comp.team_size_min or 1)
    min_female = int(rules.get('min_female') or 0)

    members = list(team.members.select_related('user').all())
    current_count = len(members)
    female_count = sum(1 for m in members if m.user.gender == User.Gender.FEMALE)

    violations = []
    if current_count > max_members:
        violations.append(f'Team exceeds maximum capacity of {max_members} members.')
    if current_count >= max_members and female_count < min_female:
        violations.append(
            f'Competition requires at least {min_female} female member(s).'
        )

    can_add = True
    add_block_reason = ''
    if candidate_user is not None:
        if any(m.user_id == candidate_user.id for m in members):
            can_add = False
            add_block_reason = 'User is already a member of this team.'
        elif current_count >= max_members:
            can_add = False
            add_block_reason = f'Team is already at maximum capacity ({max_members}/{max_members}).'
        else:
            projected_count = current_count + 1
            projected_female = female_count + (
                1 if candidate_user.gender == User.Gender.FEMALE else 0
            )
            remaining_after = max_members - projected_count
            if projected_female + remaining_after < min_female:
                can_add = False
                add_block_reason = (
                    f'Cannot add member: remaining slots must satisfy the minimum '
                    f'{min_female} female member quota.'
                )

    female_quota_met = female_count >= min_female
    return {
        'is_valid': len(violations) == 0 and current_count >= min_members and female_quota_met,
        'can_add_member': can_add,
        'add_block_reason': add_block_reason,
        'current_members': current_count,
        'min_members': min_members,
        'max_members': max_members,
        'remaining_slots': max(0, max_members - current_count),
        'female_count': female_count,
        'min_female_required': min_female,
        'female_quota_met': female_quota_met,
        'quota_rule_label': comp.quota_rule_text,
        'violations': violations,
    }


def _resolve_competition(comp_identifier) -> Competition:
    if isinstance(comp_identifier, Competition):
        return comp_identifier
    if str(comp_identifier).isdigit():
        comp = Competition.objects.filter(pk=int(comp_identifier)).first()
    else:
        comp = Competition.objects.filter(slug=str(comp_identifier)).first()
    if not comp:
        raise ValidationError({'competition': 'Target competition not found.'})
    return comp


def _normalize_join_policy(value: str) -> str:
    v = (value or 'request').strip().lower()
    mapping = {
        'open': Team.JoinPolicy.OPEN,
        'open application': Team.JoinPolicy.OPEN,
        'open to all': Team.JoinPolicy.OPEN,
        'request': Team.JoinPolicy.REQUEST,
        'request to join': Team.JoinPolicy.REQUEST,
        'invite_only': Team.JoinPolicy.INVITE_ONLY,
        'invite only': Team.JoinPolicy.INVITE_ONLY,
        'closed': Team.JoinPolicy.INVITE_ONLY,
    }
    return mapping.get(v, Team.JoinPolicy.REQUEST)


@transaction.atomic
def create_team(leader: User, data: dict) -> Team:
    competition = _resolve_competition(data.get('competition') or data.get('competitionId'))
    join_policy = _normalize_join_policy(data.get('join_policy') or data.get('joinPolicy'))
    description = data.get('description') or data.get('tagline') or ''

    team = Team.objects.create(
        competition=competition,
        name=data['name'].strip(),
        description=description.strip(),
        leader=leader,
        join_policy=join_policy,
        accent=data.get('accent', '#2563eb'),
        tags=data.get('tags', []),
    )

    TeamMember.objects.create(
        team=team,
        user=leader,
        role=data.get('leader_role') or leader.role_title or 'Captain',
    )

    roles_input = data.get('roles') or data.get('vacantRoles') or []
    global_skills = data.get('requiredSkills') or []
    for role_item in roles_input:
        if isinstance(role_item, str):
            title = role_item.strip()
            skill_names = global_skills
        elif isinstance(role_item, dict):
            title = str(role_item.get('title', '')).strip()
            skill_names = role_item.get('required_skills') or global_skills
        else:
            continue
        if not title:
            continue
        role_obj = TeamRole.objects.create(team=team, title=title)
        for s_name in skill_names:
            skill, _ = Skill.objects.get_or_create(name=str(s_name).strip())
            role_obj.required_skills.add(skill)

    quota = validate_team_quota(team)
    if quota['remaining_slots'] == 0:
        team.status = Team.Status.FULL
        team.save(update_fields=['status'])

    return team


@transaction.atomic
def create_team_role(team: Team, actor: User, title: str, skill_names: list) -> TeamRole:
    if team.leader_id != actor.id:
        raise PermissionDenied('Only the team leader can manage team roles.')
    role = TeamRole.objects.create(team=team, title=title.strip())
    for s in skill_names:
        if isinstance(s, int) or (isinstance(s, str) and s.isdigit()):
            skill = Skill.objects.filter(pk=int(s)).first()
        else:
            skill, _ = Skill.objects.get_or_create(name=str(s).strip())
        if skill:
            role.required_skills.add(skill)
    return role


@transaction.atomic
def send_team_invite(
    team: Team,
    leader: User,
    to_user: User,
    role: TeamRole | None = None,
    role_title: str = '',
    message: str = '',
) -> TeamRequest:
    if team.leader_id != leader.id:
        raise PermissionDenied('Only the team leader can send squad invitations.')
    if to_user.id == leader.id:
        raise ValidationError({'to_user': 'You cannot invite yourself.'})

    quota = validate_team_quota(team, candidate_user=to_user)
    if not quota['can_add_member']:
        raise ValidationError({'team': quota['add_block_reason']})

    existing = TeamRequest.objects.filter(
        team=team,
        to_user=to_user,
        request_type=TeamRequest.RequestType.INVITE,
        status=TeamRequest.Status.PENDING,
    ).first()
    if existing:
        raise ValidationError({'to_user': 'An invitation is already pending for this user.'})

    resolved_title = (role.title if role else role_title) or to_user.preferred_role or to_user.role_title
    req = TeamRequest.objects.create(
        request_type=TeamRequest.RequestType.INVITE,
        team=team,
        from_user=leader,
        to_user=to_user,
        role=role,
        role_title=resolved_title,
        message=message or f'{team.name} invited you to join as {resolved_title}.',
    )

    create_notification(
        user=to_user,
        notification_type='invite',
        title=f'Squad Invitation: {team.name}',
        body=f'{leader.full_name} invited you to join {team.name} as {resolved_title}.',
        data={'request_id': req.id, 'team_id': team.id, 'team_name': team.name, 'role': resolved_title},
    )
    return req


@transaction.atomic
def apply_to_join_team(
    team: Team,
    applicant: User,
    role: TeamRole | None = None,
    role_title: str = '',
    message: str = '',
) -> tuple[TeamRequest, bool]:
    if team.join_policy == Team.JoinPolicy.INVITE_ONLY:
        raise PermissionDenied('This squad is invite-only.')

    quota = validate_team_quota(team, candidate_user=applicant)
    if not quota['can_add_member']:
        raise ValidationError({'team': quota['add_block_reason']})

    existing = TeamRequest.objects.filter(
        team=team,
        from_user=applicant,
        request_type=TeamRequest.RequestType.JOIN_REQUEST,
        status=TeamRequest.Status.PENDING,
    ).first()
    if existing:
        raise ValidationError({'team': 'You already have a pending join request for this team.'})

    resolved_title = (role.title if role else role_title) or applicant.preferred_role or applicant.role_title

    req = TeamRequest.objects.create(
        request_type=TeamRequest.RequestType.JOIN_REQUEST,
        team=team,
        from_user=applicant,
        to_user=team.leader,
        role=role,
        role_title=resolved_title,
        message=message or f'{applicant.full_name} requested to join as {resolved_title}.',
    )

    if team.join_policy == Team.JoinPolicy.OPEN:
        accept_team_request(req, actor=team.leader)
        req.refresh_from_db()
        return req, True

    create_notification(
        user=team.leader,
        notification_type='request',
        title=f'Join Request: {team.name}',
        body=f'{applicant.full_name} applied to join {team.name} as {resolved_title}.',
        data={'request_id': req.id, 'team_id': team.id, 'applicant_id': applicant.id, 'role': resolved_title},
    )
    return req, False


@transaction.atomic
def accept_team_request(team_request: TeamRequest, actor: User) -> TeamMember:
    req = TeamRequest.objects.select_for_update().select_related('team', 'from_user', 'to_user', 'role').get(
        pk=team_request.pk
    )
    team = Team.objects.select_for_update().select_related('competition', 'leader').get(pk=req.team_id)

    if req.status != TeamRequest.Status.PENDING:
        raise ValidationError({'status': f'Request is already {req.status}.'})

    if req.request_type == TeamRequest.RequestType.JOIN_REQUEST:
        if actor.id != team.leader_id:
            raise PermissionDenied('Only the team leader can accept join requests.')
        new_member_user = req.from_user
    else:
        if actor.id != req.to_user_id:
            raise PermissionDenied('Only the invited user can accept this invitation.')
        new_member_user = req.to_user

    quota = validate_team_quota(team, candidate_user=new_member_user)
    if not quota['can_add_member']:
        raise ValidationError({'team': quota['add_block_reason']})

    assigned_role = req.role_title or (req.role.title if req.role else new_member_user.role_title)
    member = TeamMember.objects.create(
        team=team,
        user=new_member_user,
        role=assigned_role,
    )

    if req.role and req.role.filled_by_id is None:
        req.role.filled_by = new_member_user
        req.role.save(update_fields=['filled_by'])
    elif assigned_role:
        open_role = team.roles.filter(filled_by__isnull=True, title__iexact=assigned_role).first()
        if open_role:
            open_role.filled_by = new_member_user
            open_role.save(update_fields=['filled_by'])

    req.status = TeamRequest.Status.ACCEPTED
    req.save(update_fields=['status'])

    updated_quota = validate_team_quota(team)
    if updated_quota['remaining_slots'] == 0 and team.status != Team.Status.FULL:
        team.status = Team.Status.FULL
        team.save(update_fields=['status'])

    if req.request_type == TeamRequest.RequestType.JOIN_REQUEST:
        create_notification(
            user=new_member_user,
            notification_type='system',
            title=f'Accepted into {team.name}',
            body=f'Your request to join {team.name} as {assigned_role} was accepted!',
            data={'team_id': team.id, 'request_id': req.id},
        )
    else:
        create_notification(
            user=team.leader,
            notification_type='system',
            title=f'{new_member_user.full_name} Joined {team.name}',
            body=f'{new_member_user.full_name} accepted your invitation to join {team.name}.',
            data={'team_id': team.id, 'request_id': req.id, 'user_id': new_member_user.id},
        )

    return member


@transaction.atomic
def decline_team_request(team_request: TeamRequest, actor: User) -> TeamRequest:
    req = TeamRequest.objects.select_for_update().select_related('team', 'from_user', 'to_user').get(
        pk=team_request.pk
    )
    if req.status != TeamRequest.Status.PENDING:
        raise ValidationError({'status': f'Request is already {req.status}.'})

    if req.request_type == TeamRequest.RequestType.JOIN_REQUEST:
        if actor.id != req.team.leader_id:
            raise PermissionDenied('Only the team leader can decline join requests.')
        notify_user = req.from_user
    else:
        if actor.id != req.to_user_id:
            raise PermissionDenied('Only the invited user can decline this invitation.')
        notify_user = req.from_user

    req.status = TeamRequest.Status.DECLINED
    req.save(update_fields=['status'])

    create_notification(
        user=notify_user,
        notification_type='system',
        title=f'Request Declined: {req.team.name}',
        body=f'The {req.get_request_type_display().lower()} for {req.team.name} was declined.',
        data={'team_id': req.team.id, 'request_id': req.id},
    )
    return req


@transaction.atomic
def remove_or_leave_member(team: Team, member_identifier: int, actor: User) -> None:
    member = (
        TeamMember.objects.filter(team=team, pk=member_identifier).first()
        or TeamMember.objects.filter(team=team, user_id=member_identifier).first()
    )
    if not member:
        raise ValidationError({'member': 'Team member not found.'})

    is_leader = actor.id == team.leader_id
    is_self = actor.id == member.user_id

    if not (is_leader or is_self):
        raise PermissionDenied('Only the team leader or the member themselves can remove this membership.')
    if member.user_id == team.leader_id:
        raise ValidationError({'member': 'Team leader cannot be removed from their own team.'})

    user_id = member.user_id
    member.delete()
    TeamRole.objects.filter(team=team, filled_by_id=user_id).update(filled_by=None)

    if team.status == Team.Status.FULL:
        team.status = Team.Status.FORMING
        team.save(update_fields=['status'])
