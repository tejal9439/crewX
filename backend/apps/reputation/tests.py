from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import Skill, User, UserSkill
from apps.competitions.models import Competition
from apps.reputation.models import Rating, ReputationScore
from apps.reputation.services import recalculate_reputation
from apps.tasks.models import Task
from apps.teams.models import Team, TeamMember


@pytest.mark.django_db
def test_rating_validation_and_reputation_recalculation():
    client = APIClient()
    rater = User.objects.create_user(email='rater@crewx.app', password='Password123!', full_name='Rater')
    ratee = User.objects.create_user(email='ratee@crewx.app', password='Password123!', full_name='Ratee')
    outsider = User.objects.create_user(email='outsider@crewx.app', password='Password123!', full_name='Outsider')

    comp = Competition.objects.create(
        slug='rep-hack',
        title='Rep Hack',
        organizer='CrewX',
        category='AI',
        description='Test comp',
        registration_deadline=timezone.localdate() + timedelta(days=20),
    )
    team = Team.objects.create(competition=comp, name='Rep Squad', leader=rater)
    TeamMember.objects.create(team=team, user=rater, role='Leader')
    TeamMember.objects.create(team=team, user=ratee, role='Developer')

    client.force_authenticate(user=rater)

    # Self-rating must fail
    res_self = client.post(
        '/api/v1/ratings/',
        {
            'ratee': rater.id,
            'team': team.id,
            'communication': 5,
            'technical_skill': 5,
            'teamwork': 5,
            'leadership': 5,
            'punctuality': 5,
        },
        format='json',
    )
    assert res_self.status_code == 400

    # Non-teammate rating must fail
    res_outsider = client.post(
        '/api/v1/ratings/',
        {
            'ratee': outsider.id,
            'team': team.id,
            'communication': 5,
            'technical_skill': 5,
            'teamwork': 5,
            'leadership': 5,
            'punctuality': 5,
        },
        format='json',
    )
    assert res_outsider.status_code == 400

    # Add on-time task completion for ratee
    Task.objects.create(
        team=team,
        title='Build API',
        status=Task.Status.DONE,
        priority=Task.Priority.HIGH,
        assignee=ratee,
        deadline=timezone.localdate() + timedelta(days=2),
        completed_at=timezone.now(),
        created_by=rater,
    )

    # Valid peer rating succeeds
    res_ok = client.post(
        '/api/v1/ratings/',
        {
            'ratee': ratee.id,
            'team': team.id,
            'communication': 5,
            'technical_skill': 4,
            'teamwork': 5,
            'leadership': 4,
            'punctuality': 5,
            'comment': 'Delivered cleanly ahead of sprint review.',
        },
        format='json',
    )
    assert res_ok.status_code == 201
    assert Rating.objects.filter(rater=rater, ratee=ratee, team=team).count() == 1

    # Duplicate rating in same team must fail
    res_dup = client.post(
        '/api/v1/ratings/',
        {
            'ratee': ratee.id,
            'team': team.id,
            'communication': 5,
            'technical_skill': 5,
            'teamwork': 5,
            'leadership': 5,
            'punctuality': 5,
        },
        format='json',
    )
    assert res_dup.status_code == 400

    rep = ReputationScore.objects.get(user=ratee)
    assert rep.ratings_count == 1
    assert rep.delivery_reliability == 100.0
    assert rep.overall_score > 90.0


@pytest.mark.django_db
def test_history_and_portfolio_pdf():
    client = APIClient()
    user = User.objects.create_user(
        email='portfolio@crewx.app',
        password='Password123!',
        full_name='Aarav Mehta',
        university='IIT Bombay',
        bio='Full stack ML builder.',
    )
    skill = Skill.objects.create(name='PyTorch', category='AI/ML')
    UserSkill.objects.create(user=user, skill=skill, proficiency=5)
    comp = Competition.objects.create(
        slug='hist-hack',
        title='History Hack',
        organizer='IITB',
        category='AI',
        description='Desc',
        registration_deadline=timezone.localdate() + timedelta(days=15),
    )
    team = Team.objects.create(
        competition=comp,
        name='Alpha Squad',
        leader=user,
        status=Team.Status.SUBMITTED,
    )
    TeamMember.objects.create(team=team, user=user, role='ML Lead')
    recalculate_reputation(user)

    client.force_authenticate(user=user)
    hist_res = client.get('/api/v1/users/me/history/')
    assert hist_res.status_code == 200
    assert hist_res.data['stats']['competitions_count'] == 1
    assert hist_res.data['stats']['wins_or_submissions'] == 1
    assert len(hist_res.data['entries']) == 1

    pdf_res = client.get('/api/v1/users/me/portfolio.pdf')
    assert pdf_res.status_code == 200
    assert pdf_res['Content-Type'] == 'application/pdf'
    assert pdf_res.content.startswith(b'%PDF-')
