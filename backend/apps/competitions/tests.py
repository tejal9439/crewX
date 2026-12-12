from datetime import timedelta
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Competition


class CompetitionTests(APITestCase):
    def setUp(self):
        today = timezone.localdate()
        self.sih = Competition.objects.create(
            slug='sih-2026',
            title='Smart India Hackathon 2026',
            organizer='AICTE',
            category='Smart Automation',
            description='National innovation hackathon.',
            team_size_min=6,
            team_size_max=6,
            registration_deadline=today + timedelta(days=3),
            quota_rules={'team_size': 6, 'min_female': 1},
        )
        self.open_comp = Competition.objects.create(
            slug='eth-india-2026',
            title='EthIndia 2026',
            organizer='Devfolio',
            category='Web3',
            description='Web3 hackathon.',
            team_size_min=2,
            team_size_max=4,
            registration_deadline=today + timedelta(days=30),
        )

    def test_computed_status_and_slug_lookup(self):
        self.assertEqual(self.sih.status, 'Closing Soon')
        self.assertEqual(self.open_comp.status, 'Open')

        res = self.client.get(reverse('competition-detail', kwargs={'pk': 'sih-2026'}))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'Closing Soon')
        self.assertTrue(res.data['quotaFemaleRequired'])
