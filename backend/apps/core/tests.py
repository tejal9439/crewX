from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ContactMessage


class CoreApiTests(APITestCase):
    def test_health_endpoint(self):
        res = self.client.get(reverse('health'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'ok')

    def test_contact_submission(self):
        res = self.client.post(
            reverse('contact'),
            {
                'name': 'Tejal Sharma',
                'email': 'tejal@crewx.app',
                'subject': 'Competition Partnership',
                'message': 'Interested in listing our college hackathon on CrewX.',
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)
