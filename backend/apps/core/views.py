from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Count, Q
from drf_spectacular.utils import extend_schema
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.core.models import ContactMessage
from apps.matching.services import recommend_teammates
from apps.reputation.models import ReputationScore
from apps.tasks.models import Task
from apps.tasks.serializers import TaskSerializer
from apps.teams.models import Team
from apps.teams.serializers import TeamListSerializer


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ('id', 'name', 'email', 'subject', 'message', 'created_at')
        read_only_fields = ('id', 'created_at')

    def validate_message(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError('Message must be at least 10 characters.')
        return value.strip()


class HealthView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        return Response({'status': 'ok', 'service': 'crewx-backend'})


class ContactCreateView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'contact'

    @extend_schema(request=ContactSerializer, responses={201: ContactSerializer})
    def post(self, request):
        serializer = ContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        contact = serializer.save()
        send_mail(
            subject=f'[CrewX Dispatch] {contact.subject}',
            message=f'From: {contact.name} <{contact.email}>\n\n{contact.message}',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.CONTACT_INBOX_EMAIL],
            fail_silently=True,
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        user = request.user
        squads = (
            Team.objects.filter(members__user=user)
            .select_related('competition', 'leader')
            .prefetch_related('members__user', 'roles__required_skills', 'tasks')
            .distinct()
        )

        squad_ids = [s.id for s in squads]
        task_qs = (
            Task.objects.filter(team_id__in=squad_ids)
            .select_related('team', 'assignee', 'created_by')
            .order_by('status', 'order', 'deadline')
        )
        task_counts = task_qs.aggregate(
            total=Count('id'),
            pending=Count('id', filter=~Q(status='done')),
            in_progress=Count('id', filter=Q(status='in_progress')),
            completed=Count('id', filter=Q(status='done')),
        )

        rep = ReputationScore.objects.filter(user=user).first()
        primary_squad = squads.first()
        top_matches = []
        if primary_squad:
            top_matches = recommend_teammates(primary_squad)[:3]

        return Response({
            'summary': {
                'activeSquads': squads.count(),
                'pendingTasks': task_counts['pending'] or 0,
                'inProgressTasks': task_counts['in_progress'] or 0,
                'completedTasks': task_counts['completed'] or 0,
                'talentPoolCount': User.objects.filter(is_active=True).count(),
                'reliabilityScore': round(rep.delivery_reliability) if rep else 98,
                'overallScore': round(rep.overall_score) if rep else 98,
            },
            'activeSquads': TeamListSerializer(squads, many=True, context={'request': request}).data,
            'topMatches': top_matches,
            'sprintTasks': TaskSerializer(task_qs[:10], many=True).data,
        })
