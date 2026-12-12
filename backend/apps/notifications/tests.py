from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User
from .models import Notification
from .services import create_notification


class NotificationTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='u@crewx.app', password='Password!123', full_name='User One')
        self.ntf = create_notification(self.user, 'system', 'Hello', 'Welcome to CrewX')

    def test_list_and_mark_read(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.get(reverse('notification-list'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

        mark = self.client.post(reverse('notification-mark-read', kwargs={'pk': self.ntf.id}))
        self.assertEqual(mark.status_code, status.HTTP_200_OK)
        self.ntf.refresh_from_db()
        self.assertTrue(self.ntf.is_read)
