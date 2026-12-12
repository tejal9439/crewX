from datetime import timedelta
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.competitions.models import Competition
from .models import Team, TeamMember, TeamRole
from .services import accept_team_request, apply_to_join_team, create_team, validate_team_quota


class TeamsQuotaAndFlowTests(APITestCase):
    def setUp(self):
        self.leader = User.objects.create_user(
            email='leader@crewx.app', password='Password!123', full_name='Leader Dev', gender='male'
        )
        self.female_dev = User.objects.create_user(
            email='female@crewx.app', password='Password!123', full_name='Female Dev', gender='female'
        )
        self.male_dev = User.objects.create_user(
            email='male@crewx.app', password='Password!123', full_name='Male Dev', gender='male'
        )
        self.sih = Competition.objects.create(
            slug='sih-2026',
            title='Smart India Hackathon 2026',
            organizer='AICTE',
            category='GovTech',
            description='SIH',
            team_size_min=2,
            team_size_max=2,
            registration_deadline=timezone.localdate() + timedelta(days=5),
            quota_rules={'team_size': 2, 'min_female': 1},
        )
        self.team = create_team(
            self.leader,
            {
                'competition': 'sih-2026',
                'name': 'QuotaSquad',
                'roles': ['Backend Lead'],
                'requiredSkills': ['Django'],
            },
        )

    def test_quota_blocks_non_female_when_last_slot_needs_female(self):
        quota = validate_team_quota(self.team, candidate_user=self.male_dev)
        self.assertFalse(quota['can_add_member'])
        self.assertIn('female', quota['add_block_reason'].lower())

    def test_join_and_accept_flow_fills_role_and_marks_full(self):
        role = self.team.roles.first()
        req, auto_accepted = apply_to_join_team(
            self.team, self.female_dev, role=role, message='Joining as backend!'
        )
        self.assertFalse(auto_accepted)

        # Non-leader cannot accept
        with self.assertRaises(PermissionDenied):
            accept_team_request(req, actor=self.male_dev)

        member = accept_team_request(req, actor=self.leader)
        self.assertEqual(member.user_id, self.female_dev.id)
        self.team.refresh_from_db()
        role.refresh_from_db()
        self.assertEqual(self.team.status, Team.Status.FULL)
        self.assertEqual(role.filled_by_id, self.female_dev.id)

        # Non-member cannot read roster endpoint
        self.client.force_authenticate(user=self.male_dev)
        res = self.client.get(reverse('team-roster', kwargs={'pk': self.team.id}))
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
