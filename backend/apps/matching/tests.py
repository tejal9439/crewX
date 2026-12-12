from datetime import timedelta
from django.test import TestCase
from django.utils import timezone

from apps.accounts.models import Skill, User, UserSkill
from apps.competitions.models import Competition
from apps.teams.services import create_team
from .services import recommend_teammates, synergy


class MatchingServiceTests(TestCase):
    def setUp(self):
        self.leader = User.objects.create_user(
            email='lead@crewx.app', password='Password!123', full_name='Leader', role_title='Frontend Lead'
        )
        self.comp = Competition.objects.create(
            slug='test-comp',
            title='Test Hack',
            organizer='Org',
            category='AI',
            description='Desc',
            team_size_min=2,
            team_size_max=4,
            registration_deadline=timezone.localdate() + timedelta(days=10),
        )
        self.team = create_team(
            self.leader,
            {
                'competition': 'test-comp',
                'name': 'Alpha',
                'roles': ['AI / Computer Vision Specialist'],
                'requiredSkills': ['PyTorch', 'OpenCV'],
            },
        )
        self.strong_fit = User.objects.create_user(
            email='cv@crewx.app',
            password='Password!123',
            full_name='CV Dev',
            role_title='AI / Computer Vision Specialist',
            experience_level='advanced',
            is_available=True,
        )
        for s_name in ('PyTorch', 'OpenCV'):
            s, _ = Skill.objects.get_or_create(name=s_name)
            UserSkill.objects.create(user=self.strong_fit, skill=s, proficiency=5)

        self.weak_fit = User.objects.create_user(
            email='weak@crewx.app',
            password='Password!123',
            full_name='Other Dev',
            role_title='Marketing',
            experience_level='intermediate',
            is_available=False,
        )

    def test_synergy_weights_and_ordering(self):
        strong = synergy(self.team, self.strong_fit)
        weak = synergy(self.team, self.weak_fit)
        self.assertGreater(strong['score'], weak['score'])
        self.assertGreaterEqual(strong['score'], 85)
        self.assertEqual(strong['explanation']['matched_role'], 'AI / Computer Vision Specialist')
        self.assertIn('PyTorch', strong['explanation']['covered_skills'])

        recs = recommend_teammates(self.team)
        self.assertEqual(recs[0]['email'], self.strong_fit.email)
