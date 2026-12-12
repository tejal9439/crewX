from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.teams.models import Team
from .models import Message
from .serializers import MessageCreateSerializer, MessageSerializer
from .services import create_chat_message, is_team_member, mark_team_messages_read


class TeamMessagesView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = MessageSerializer

    def _get_team(self):
        team = get_object_or_404(Team, pk=self.kwargs['team_id'])
        if not is_team_member(team.id, self.request.user.id):
            raise PermissionDenied('Only team members can access team chat.')
        return team

    def get_queryset(self):
        team = self._get_team()
        mark_team_messages_read(team, self.request.user)
        return Message.objects.filter(team=team).select_related('sender', 'team').order_by('created_at', 'id')

    def create(self, request, *args, **kwargs):
        team = self._get_team()
        serializer = MessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        msg = create_chat_message(
            team=team,
            sender=request.user,
            content=serializer.validated_data['resolved_content'],
            is_nudge=serializer.validated_data['resolved_nudge'],
        )
        return Response(MessageSerializer(msg).data, status=status.HTTP_201_CREATED)
