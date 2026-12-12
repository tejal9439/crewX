from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.services import notify_task_assigned
from apps.teams.models import Team
from .models import Task
from .permissions import IsTaskTeamMember
from .serializers import TaskCreateUpdateSerializer, TaskMoveSerializer, TaskSerializer
from .services import create_task, move_task, normalize_priority, normalize_status


class TeamTaskListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TaskSerializer
    filterset_fields = ['assignee', 'priority', 'status']
    search_fields = ['title', 'description']
    ordering_fields = ['order', 'deadline', 'priority', 'created_at']

    def _get_team(self):
        team = get_object_or_404(Team, pk=self.kwargs['team_id'])
        if not team.members.filter(user_id=self.request.user.id).exists():
            raise PermissionDenied('Only team members can access team tasks.')
        return team

    def get_queryset(self):
        team = self._get_team()
        return (
            Task.objects.filter(team=team)
            .select_related('team', 'assignee', 'created_by')
            .order_by('status', 'order', 'deadline', 'id')
        )

    def create(self, request, *args, **kwargs):
        team = self._get_team()
        serializer = TaskCreateUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task = create_task(team, request.user, serializer.validated_data)
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated, IsTaskTeamMember]
    queryset = Task.objects.select_related('team', 'assignee', 'created_by').all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return TaskCreateUpdateSerializer
        return TaskSerializer

    def update(self, request, *args, **kwargs):
        task = self.get_object()
        partial = kwargs.pop('partial', False)
        serializer = TaskCreateUpdateSerializer(data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        old_assignee_id = task.assignee_id
        old_status = task.status

        if 'title' in data:
            task.title = data['title'].strip()
        if 'description' in data:
            task.description = data['description'].strip()
        if 'status' in data:
            task.status = normalize_status(data['status'])
        if 'priority' in data:
            task.priority = normalize_priority(data['priority'])
        if 'assignee' in data:
            assignee = data['assignee']
            if assignee and not task.team.members.filter(user_id=assignee.id).exists():
                return Response(
                    {'error': 'validation_error', 'detail': 'Assignee must be a team member.', 'fields': {'assignee': 'Assignee must be a team member.'}},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            task.assignee = assignee
        if 'deadline' in data:
            task.deadline = data['deadline']
        if 'tags' in data:
            task.tags = data['tags']

        if task.status == Task.Status.DONE and old_status != Task.Status.DONE:
            task.completed_at = timezone.now()
        elif task.status != Task.Status.DONE:
            task.completed_at = None

        task.save()

        if task.assignee and task.assignee_id != old_assignee_id and task.assignee_id != request.user.id:
            notify_task_assigned(task)
        if task.assignee and old_status != task.status and (
            old_status == Task.Status.DONE or task.status == Task.Status.DONE
        ):
            from apps.reputation.services import recalculate_reputation
            recalculate_reputation(task.assignee)

        return Response(TaskSerializer(task).data)


class TaskMoveView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        task = get_object_or_404(Task.objects.select_related('team', 'assignee', 'created_by'), pk=pk)
        if not task.team.members.filter(user_id=request.user.id).exists():
            raise PermissionDenied('Only team members can move tasks.')
        serializer = TaskMoveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        moved = move_task(
            task=task,
            new_status=serializer.validated_data['status'],
            new_order=serializer.validated_data.get('order'),
        )
        return Response(TaskSerializer(moved).data)
