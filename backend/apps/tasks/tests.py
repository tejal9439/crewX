from datetime import timedelta
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.competitions.models import Competition
from apps.teams.services import create_team
from .models import Task
from .services import create_task, move_task


class TaskTests(APITestCase):
    def setUp(self):
        self.leader = User.objects.create_user(email='l@crewx.app', password='Password!123', full_name='Leader')
        self.outsider = User.objects.create_user(email='o@crewx.app', password='Password!123', full_name='Outsider')
        self.comp = Competition.objects.create(
            slug='task-comp',
            title='Task Hack',
            organizer='Org',
            category='AI',
            description='Desc',
            registration_deadline=timezone.localdate() + timedelta(days=5),
        )
        self.team = create_team(self.leader, {'competition': 'task-comp', 'name': 'TaskSquad'})

    def test_move_task_to_done_updates_completed_at_and_blocks_outsider(self):
        task = create_task(
            self.team,
            self.leader,
            {'title': 'Build API', 'assignee': self.leader, 'deadline': timezone.localdate() + timedelta(days=2)},
        )
        moved = move_task(task, 'done', 0)
        self.assertEqual(moved.status, Task.Status.DONE)
        self.assertIsNotNone(moved.completed_at)

        self.client.force_authenticate(user=self.outsider)
        res = self.client.get(reverse('team-tasks', kwargs={'team_id': self.team.id}))
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
