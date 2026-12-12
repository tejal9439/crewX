from django.db.models import Prefetch

from apps.accounts.models import User, UserSkill
from apps.accounts.serializers import UserPublicSerializer
from apps.teams.models import Team


def _tokenize(text: str) -> set[str]:
    return {
        tok.strip().lower()
        for tok in (text or '').replace('/', ' ').replace('&', ' ').replace('-', ' ').split()
        if len(tok.strip()) > 1
    }


def synergy(team: Team, candidate: User) -> dict:
    """
    Calculate 0-100 synergy score + structured explanation between a Team and a candidate User.

    Weights:
    - Skill complementarity: 40%
    - Role fit: 25%
    - Availability: 15%
    - Experience balance: 10%
    - Reputation: 10%
    """
    open_roles = list(team.roles.filter(filled_by__isnull=True).prefetch_related('required_skills'))
    existing_members = list(
        team.members.select_related('user').prefetch_related('user__user_skills__skill').all()
    )

    candidate_skills = {
        us.skill.name.lower(): us for us in candidate.user_skills.select_related('skill').all()
    }
    team_member_skills = set()
    member_levels = []
    for member in existing_members:
        member_levels.append(member.user.experience_level)
        for us in member.user.user_skills.all():
            team_member_skills.add(us.skill.name.lower())

    missing_required_skills = {}
    for role in open_roles:
        for req_skill in role.required_skills.all():
            key = req_skill.name.lower()
            if key not in team_member_skills:
                missing_required_skills[key] = req_skill.name

    # 1. Skill Complementarity (0 - 40)
    covered_skills = []
    if missing_required_skills:
        total_weight = 0.0
        for key, display_name in missing_required_skills.items():
            if key in candidate_skills:
                prof = candidate_skills[key].proficiency
                total_weight += prof / 5.0
                covered_skills.append(display_name)
        skill_score = (total_weight / len(missing_required_skills)) * 40.0
    else:
        novel = [
            us.skill.name
            for k, us in candidate_skills.items()
            if k not in team_member_skills
        ]
        covered_skills = novel[:5]
        if candidate_skills:
            avg_prof = sum(us.proficiency / 5.0 for us in candidate_skills.values()) / len(candidate_skills)
            novel_ratio = min(1.0, len(novel) / max(1, len(candidate_skills)))
            skill_score = (0.5 + 0.5 * novel_ratio) * avg_prof * 40.0
        else:
            skill_score = 10.0

    # 2. Role Fit (0 - 25)
    cand_role_tokens = _tokenize(candidate.role_title) | _tokenize(candidate.preferred_role)
    matched_role = None
    best_overlap = 0.0
    for role in open_roles:
        role_tokens = _tokenize(role.title)
        if not role_tokens:
            continue
        overlap = len(cand_role_tokens & role_tokens) / len(role_tokens)
        if role.title.lower() in (candidate.role_title or '').lower() or (
            candidate.preferred_role and role.title.lower() in candidate.preferred_role.lower()
        ):
            overlap = 1.0
        if overlap > best_overlap:
            best_overlap = overlap
            matched_role = role.title

    if best_overlap >= 0.5:
        role_score = 25.0
    elif best_overlap > 0:
        role_score = 15.0
    elif not open_roles:
        role_score = 12.0
    else:
        role_score = 0.0

    # 3. Availability (0 - 15)
    availability_score = 15.0 if candidate.is_available else 0.0

    # 4. Experience Balance (0 - 10)
    if candidate.experience_level not in member_levels:
        experience_score = 10.0
    elif candidate.experience_level == User.ExperienceLevel.ADVANCED and member_levels.count(
        User.ExperienceLevel.BEGINNER
    ) > 0:
        experience_score = 10.0
    else:
        experience_score = 6.0

    # 5. Reputation (0 - 10)
    rep = getattr(candidate, 'reputation_score', None)
    rep_base = rep.overall_score if rep and rep.overall_score > 0 else 85.0
    reputation_score = max(0.0, min(10.0, (rep_base / 100.0) * 10.0))

    total_score = round(
        max(0.0, min(100.0, skill_score + role_score + availability_score + experience_score + reputation_score))
    )

    reasons = []
    if matched_role and role_score > 0:
        reasons.append(f'Matches open role vacancy "{matched_role}" (+{round(role_score)} pts).')
    if covered_skills:
        reasons.append(f'Covers complementary skills: {", ".join(covered_skills[:4])} (+{round(skill_score)} pts).')
    if candidate.is_available:
        reasons.append('Currently available and looking for a squad (+15 pts).')
    if rep and rep.delivery_reliability:
        reasons.append(f'Verified {round(rep.delivery_reliability)}% sprint delivery reliability.')

    why_match = reasons[0] if reasons else 'Strong balanced addition to the squad.'
    label = 'HIGH COMPLEMENT' if total_score >= 80 else ('SYNERGY FIT' if total_score >= 60 else 'PARTIAL FIT')

    return {
        'score': total_score,
        'label': label,
        'complementarySkills': covered_skills,
        'reasons': reasons,
        'explanation': {
            'covered_skills': covered_skills,
            'matched_role': matched_role,
            'why_match': why_match,
            'reasons': reasons,
            'breakdown': {
                'skill_complementarity': round(skill_score, 1),
                'role_fit': round(role_score, 1),
                'availability': round(availability_score, 1),
                'experience_balance': round(experience_score, 1),
                'reputation': round(reputation_score, 1),
                # Compatibility keys for UI
                'roleFit': round(role_score, 1),
                'complementarity': round(skill_score, 1),
            },
        },
        'breakdown': {
            'roleFit': round(role_score, 1),
            'complementarity': round(skill_score, 1),
            'availability': round(availability_score, 1),
            'experienceBalance': round(experience_score, 1),
            'reputation': round(reputation_score, 1),
        },
    }


def recommend_teammates(target) -> list[dict]:
    """
    Given a Team or User, return candidate recommendations sorted by synergy descending.
    """
    if isinstance(target, Team):
        team = target
    elif isinstance(target, User):
        team = (
            Team.objects.filter(leader=target)
            .select_related('competition', 'leader')
            .prefetch_related('members__user__user_skills__skill', 'roles__required_skills')
            .first()
        )
        if not team:
            team = (
                Team.objects.filter(members__user=target)
                .select_related('competition', 'leader')
                .prefetch_related('members__user__user_skills__skill', 'roles__required_skills')
                .first()
            )
        if not team:
            candidates = (
                User.objects.filter(is_active=True)
                .exclude(pk=target.pk)
                .select_related('reputation_score')
                .prefetch_related('user_skills__skill', 'team_memberships')
            )
            user_skill_names = {us.skill.name.lower() for us in target.user_skills.select_related('skill').all()}
            results = []
            for cand in candidates:
                cand_skills = [us.skill.name for us in cand.user_skills.all() if us.skill.name.lower() not in user_skill_names]
                score = min(99, 55 + len(cand_skills) * 8 + (15 if cand.is_available else 0))
                payload = UserPublicSerializer(cand).data
                payload['synergy'] = {
                    'score': score,
                    'label': 'HIGH COMPLEMENT' if score >= 80 else 'SYNERGY FIT',
                    'complementarySkills': cand_skills[:4],
                    'reasons': [f'Brings complementary skills: {", ".join(cand_skills[:4]) or "Full Stack"}.'],
                    'explanation': {
                        'covered_skills': cand_skills[:4],
                        'matched_role': cand.role_title,
                        'why_match': f'Complements your stack with {", ".join(cand_skills[:3]) or cand.role_title}.',
                    },
                    'breakdown': {'roleFit': 20, 'complementarity': min(40, len(cand_skills) * 8)},
                }
                results.append(payload)
            return sorted(results, key=lambda item: item['synergy']['score'], reverse=True)
    else:
        return []

    existing_ids = set(team.members.values_list('user_id', flat=True))
    candidates = (
        User.objects.filter(is_active=True)
        .exclude(pk__in=existing_ids)
        .select_related('reputation_score')
        .prefetch_related(
            Prefetch('user_skills', queryset=UserSkill.objects.select_related('skill')),
            'team_memberships',
        )
    )

    results = []
    for cand in candidates:
        syn = synergy(team, cand)
        user_data = UserPublicSerializer(cand).data
        user_data['synergy'] = syn
        results.append(user_data)

    results.sort(key=lambda item: item['synergy']['score'], reverse=True)
    return results
