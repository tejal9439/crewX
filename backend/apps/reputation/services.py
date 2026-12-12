from io import BytesIO
from django.db import transaction
from django.db.models import Avg
from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import UserSkill
from apps.notifications.services import notify_new_rating
from apps.reputation.models import Rating, ReputationScore
from apps.tasks.models import Task
from apps.teams.models import Team, TeamMember


def recalculate_reputation(user) -> ReputationScore:
    """Recalculate average traits, delivery reliability, and overall score for a user."""
    score_obj, _ = ReputationScore.objects.get_or_create(user=user)
    ratings = Rating.objects.filter(ratee=user)
    ratings_count = ratings.count()

    if ratings_count > 0:
        agg = ratings.aggregate(
            comm=Avg('communication'),
            tech=Avg('technical_skill'),
            teamwork=Avg('teamwork'),
            lead=Avg('leadership'),
            punct=Avg('punctuality'),
        )
        avg_comm = round(float(agg['comm'] or 4.5), 2)
        avg_tech = round(float(agg['tech'] or 4.5), 2)
        avg_teamwork = round(float(agg['teamwork'] or 4.5), 2)
        avg_lead = round(float(agg['lead'] or 4.2), 2)
        avg_punct = round(float(agg['punct'] or 4.5), 2)
    else:
        avg_comm = 4.5
        avg_tech = 4.5
        avg_teamwork = 4.5
        avg_lead = 4.2
        avg_punct = 4.5

    today = timezone.localdate()
    done_deadlined = list(
        Task.objects.filter(
            assignee=user,
            status=Task.Status.DONE,
            deadline__isnull=False,
        )
    )
    overdue_open_count = (
        Task.objects.filter(assignee=user, deadline__lt=today)
        .exclude(status=Task.Status.DONE)
        .count()
    )

    total_evaluated = len(done_deadlined) + overdue_open_count
    if total_evaluated > 0:
        on_time = 0
        for task in done_deadlined:
            completed_date = (
                task.completed_at.date() if task.completed_at else today
            )
            if completed_date <= task.deadline:
                on_time += 1
        delivery_reliability = round((on_time / total_evaluated) * 100.0, 1)
    else:
        delivery_reliability = 95.0

    trait_mean = (avg_comm + avg_tech + avg_teamwork + avg_lead + avg_punct) / 5.0
    trait_score_100 = (trait_mean / 5.0) * 100.0
    overall_score = round((0.70 * trait_score_100) + (0.30 * delivery_reliability), 1)

    score_obj.avg_communication = avg_comm
    score_obj.avg_technical_skill = avg_tech
    score_obj.avg_teamwork = avg_teamwork
    score_obj.avg_leadership = avg_lead
    score_obj.avg_punctuality = avg_punct
    score_obj.delivery_reliability = delivery_reliability
    score_obj.overall_score = overall_score
    score_obj.ratings_count = ratings_count
    score_obj.save()
    return score_obj


def submit_rating(
    rater,
    ratee,
    team: Team,
    scores: dict,
    comment: str = '',
) -> Rating:
    """Create a peer rating between two teammates on the same team."""
    if rater.id == ratee.id:
        raise ValidationError({'ratee': 'You cannot rate yourself.'})

    rater_is_member = TeamMember.objects.filter(team=team, user=rater).exists()
    if not rater_is_member:
        raise PermissionDenied('Only members of this team can submit peer ratings.')

    ratee_is_member = TeamMember.objects.filter(team=team, user=ratee).exists()
    if not ratee_is_member:
        raise ValidationError(
            {'ratee': 'You can only rate someone who is on the same team.'}
        )

    if Rating.objects.filter(rater=rater, ratee=ratee, team=team).exists():
        raise ValidationError(
            {'detail': 'You have already rated this teammate for this team.'}
        )

    with transaction.atomic():
        rating = Rating.objects.create(
            rater=rater,
            ratee=ratee,
            team=team,
            communication=int(scores['communication']),
            technical_skill=int(scores['technical_skill']),
            teamwork=int(scores['teamwork']),
            leadership=int(scores['leadership']),
            punctuality=int(scores['punctuality']),
            comment=comment or '',
        )
        recalculate_reputation(ratee)
        notify_new_rating(rating)
    return rating


def get_ratable_members(rater, team: Team) -> list[dict]:
    """Return team members eligible to be rated by rater along with rating status."""
    if not TeamMember.objects.filter(team=team, user=rater).exists():
        raise PermissionDenied('Only team members can view ratable teammates.')

    memberships = (
        TeamMember.objects.filter(team=team)
        .exclude(user=rater)
        .select_related('user', 'user__reputation_score')
        .order_by('joined_at')
    )
    already_rated_ids = set(
        Rating.objects.filter(rater=rater, team=team).values_list('ratee_id', flat=True)
    )

    result = []
    for membership in memberships:
        member_user = membership.user
        rep = getattr(member_user, 'reputation_score', None)
        result.append(
            {
                'user_id': member_user.id,
                'full_name': member_user.full_name,
                'handle': member_user.handle,
                'role': membership.role,
                'role_title': member_user.role_title,
                'avatar_style': member_user.avatar_style,
                'overall_score': rep.overall_score if rep else 88.0,
                'already_rated': member_user.id in already_rated_ids,
            }
        )
    return result


def get_user_history(user) -> dict:
    """Compute competition history and portfolio summary statistics from TeamMember + Competition."""
    memberships = (
        TeamMember.objects.filter(user=user)
        .select_related('team', 'team__competition', 'team__leader')
        .order_by('-joined_at')
    )

    entries = []
    competition_ids = set()
    submitted_or_won = 0

    for membership in memberships:
        team = membership.team
        comp = team.competition
        competition_ids.add(comp.id)
        if team.status == Team.Status.SUBMITTED:
            result_label = 'Submitted / Finalist'
            submitted_or_won += 1
        elif comp.status == 'Closed':
            result_label = 'Completed'
        else:
            result_label = 'Active'

        entries.append(
            {
                'id': membership.id,
                'team_id': team.id,
                'team_name': team.name,
                'team_status': team.status,
                'competition_id': comp.id,
                'competition_slug': comp.slug,
                'competition_title': comp.title,
                'organizer': comp.organizer,
                'category': comp.category,
                'mode': comp.mode,
                'role': membership.role,
                'result': result_label,
                'date': (comp.start_date or comp.registration_deadline).isoformat(),
                'joined_at': membership.joined_at.isoformat(),
                'members_count': team.members.count(),
            }
        )

    rep = ReputationScore.objects.filter(user=user).first()
    tasks_completed = Task.objects.filter(
        assignee=user, status=Task.Status.DONE
    ).count()
    ratings_received = Rating.objects.filter(ratee=user).count()

    return {
        'stats': {
            'competitions_count': len(competition_ids),
            'teams_count': memberships.count(),
            'wins_or_submissions': submitted_or_won,
            'average_score': round(float(rep.overall_score), 1) if rep else 88.0,
            'delivery_reliability': round(float(rep.delivery_reliability), 1) if rep else 95.0,
            'tasks_completed': tasks_completed,
            'ratings_received': ratings_received,
        },
        'entries': entries,
    }


def generate_portfolio_pdf(user) -> bytes:
    """Render a clean one-page developer & competition portfolio PDF using ReportLab."""
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    navy = colors.HexColor('#0f172a')
    blue = colors.HexColor('#2563eb')
    slate = colors.HexColor('#475569')
    light_bg = colors.HexColor('#f1f5f9')
    border_col = colors.HexColor('#cbd5e1')

    # Header band
    pdf.setFillColor(navy)
    pdf.rect(0, height - 115, width, 115, fill=1, stroke=0)

    pdf.setFillColor(colors.white)
    pdf.setFont('Helvetica-Bold', 22)
    pdf.drawString(42, height - 48, user.full_name)

    pdf.setFont('Helvetica', 11)
    subtitle_parts = [user.role_title or 'Engineer']
    if user.university:
        subtitle_parts.append(user.university)
    if user.location:
        subtitle_parts.append(user.location)
    pdf.setFillColor(colors.HexColor('#cbd5e1'))
    pdf.drawString(42, height - 68, '  |  '.join(subtitle_parts))

    contact_parts = [user.email]
    if user.github_username:
        contact_parts.append(f'github.com/{user.github_username}')
    contact_parts.append(f'Experience: {user.experience_level.title()}')
    pdf.setFont('Helvetica', 9.5)
    pdf.drawString(42, height - 88, '  •  '.join(contact_parts))

    # Brand badge on right
    pdf.setFillColor(blue)
    pdf.roundRect(width - 135, height - 62, 92, 26, 6, fill=1, stroke=0)
    pdf.setFillColor(colors.white)
    pdf.setFont('Helvetica-Bold', 10)
    pdf.drawCentredString(width - 89, height - 53, 'CrewX Portfolio')

    y = height - 142

    # Bio section
    if user.bio:
        pdf.setFillColor(navy)
        pdf.setFont('Helvetica-Bold', 12)
        pdf.drawString(42, y, 'PROFILE SUMMARY')
        y -= 16
        pdf.setFillColor(slate)
        pdf.setFont('Helvetica', 10)
        words = user.bio.split()
        line = ''
        for word in words:
            candidate = f'{line} {word}'.strip()
            if len(candidate) > 92:
                pdf.drawString(42, y, line)
                y -= 13
                line = word
            else:
                line = candidate
        if line:
            pdf.drawString(42, y, line)
            y -= 18

    # Reputation Metrics box
    rep = ReputationScore.objects.filter(user=user).first() or recalculate_reputation(user)
    history = get_user_history(user)
    stats = history['stats']

    pdf.setFillColor(light_bg)
    pdf.setStrokeColor(border_col)
    pdf.roundRect(42, y - 62, width - 84, 62, 6, fill=1, stroke=1)

    metrics = [
        ('Overall Score', f'{rep.overall_score:.1f} / 100'),
        ('Delivery Reliability', f'{rep.delivery_reliability:.1f}%'),
        ('Competitions', str(stats['competitions_count'])),
        ('Tasks Completed', str(stats['tasks_completed'])),
        ('Peer Ratings', str(rep.ratings_count)),
    ]
    col_w = (width - 84) / len(metrics)
    for idx, (label, val) in enumerate(metrics):
        cx = 42 + col_w * idx + col_w / 2
        pdf.setFillColor(blue)
        pdf.setFont('Helvetica-Bold', 13)
        pdf.drawCentredString(cx, y - 28, val)
        pdf.setFillColor(slate)
        pdf.setFont('Helvetica', 8.5)
        pdf.drawCentredString(cx, y - 46, label)

    y -= 86

    # Trait Breakdown
    pdf.setFillColor(navy)
    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(42, y, 'PEER TRAIT SCORES (1 - 5 SCALE)')
    y -= 18

    traits = [
        ('Communication', rep.avg_communication),
        ('Technical Skill', rep.avg_technical_skill),
        ('Teamwork', rep.avg_teamwork),
        ('Leadership', rep.avg_leadership),
        ('Punctuality', rep.avg_punctuality),
    ]
    for label, val in traits:
        pdf.setFillColor(navy)
        pdf.setFont('Helvetica', 9.5)
        pdf.drawString(42, y, label)
        bar_x = 165
        bar_w = 240
        pdf.setFillColor(light_bg)
        pdf.rect(bar_x, y - 2, bar_w, 8, fill=1, stroke=0)
        pdf.setFillColor(blue)
        fill_w = max(4, min(bar_w, (val / 5.0) * bar_w))
        pdf.rect(bar_x, y - 2, fill_w, 8, fill=1, stroke=0)
        pdf.setFillColor(slate)
        pdf.drawString(bar_x + bar_w + 12, y, f'{val:.2f} / 5.0')
        y -= 16

    y -= 10

    # Skills
    pdf.setFillColor(navy)
    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(42, y, 'VERIFIED SKILLS')
    y -= 18

    user_skills = list(
        UserSkill.objects.filter(user=user)
        .select_related('skill')
        .order_by('-proficiency', 'skill__name')
    )
    if user_skills:
        pdf.setFont('Helvetica', 9.5)
        for us in user_skills[:8]:
            stars = '*' * us.proficiency
            pdf.setFillColor(navy)
            pdf.drawString(48, y, f'• {us.skill.name}')
            pdf.setFillColor(slate)
            pdf.drawString(230, y, f'[{us.skill.category}]')
            pdf.drawString(360, y, f'Proficiency: {us.proficiency}/5 ({stars})')
            y -= 14
    else:
        pdf.setFillColor(slate)
        pdf.setFont('Helvetica-Oblique', 9.5)
        pdf.drawString(48, y, 'No skills added yet.')
        y -= 16

    y -= 12

    # Competition History
    pdf.setFillColor(navy)
    pdf.setFont('Helvetica-Bold', 12)
    pdf.drawString(42, y, 'COMPETITION & TEAM HISTORY')
    y -= 18

    entries = history['entries'][:7]
    if entries:
        for entry in entries:
            if y < 65:
                break
            pdf.setFillColor(navy)
            pdf.setFont('Helvetica-Bold', 9.5)
            pdf.drawString(48, y, f"{entry['competition_title']}  —  {entry['team_name']}")
            pdf.setFillColor(slate)
            pdf.setFont('Helvetica', 8.5)
            pdf.drawString(
                58,
                y - 12,
                f"Role: {entry['role']}  |  Result: {entry['result']}  |  Date: {entry['date']}",
            )
            y -= 28
    else:
        pdf.setFillColor(slate)
        pdf.setFont('Helvetica-Oblique', 9.5)
        pdf.drawString(48, y, 'No competition participations recorded yet.')

    # Footer
    pdf.setStrokeColor(border_col)
    pdf.line(42, 42, width - 42, 42)
    pdf.setFillColor(slate)
    pdf.setFont('Helvetica', 8)
    pdf.drawString(
        42,
        28,
        f"Generated by CrewX Platform on {timezone.localdate().isoformat()}  •  Authenticated User ID #{user.id}",
    )

    pdf.showPage()
    pdf.save()
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
