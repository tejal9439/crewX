from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.teams.models import TeamRequest
from apps.teams.serializers import TeamMemberSerializer, TeamRequestSerializer
from apps.teams.services import accept_team_request, decline_team_request
from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        qs = Notification.objects.filter(user=self.request.user)
        tab = (self.request.query_params.get('tab') or self.request.query_params.get('type') or '').strip().lower()
        if tab == 'unread':
            qs = qs.filter(is_read=False)
        elif tab in ('invite', 'request', 'task', 'chat', 'system', 'rating'):
            qs = qs.filter(type=tab)
        elif tab == 'quota':
            qs = qs.filter(type='system')
        return qs


class NotificationMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        ntf = get_object_or_404(Notification, pk=pk, user=request.user)
        ntf.is_read = True
        ntf.save(update_fields=['is_read'])
        return Response(NotificationSerializer(ntf).data)


class NotificationMarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        updated = Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'marked_read': updated})


class NotificationAcceptActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        ntf = get_object_or_404(Notification, pk=pk, user=request.user)
        req_id = (ntf.data or {}).get('request_id')
        if not req_id:
            return Response({'detail': 'Notification has no linked team request.'}, status=status.HTTP_400_BAD_REQUEST)
        team_req = get_object_or_404(TeamRequest, pk=req_id)
        member = accept_team_request(team_req, actor=request.user)
        ntf.is_read = True
        ntf.save(update_fields=['is_read'])
        return Response(TeamMemberSerializer(member).data)


class NotificationDeclineActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        ntf = get_object_or_404(Notification, pk=pk, user=request.user)
        req_id = (ntf.data or {}).get('request_id')
        if not req_id:
            return Response({'detail': 'Notification has no linked team request.'}, status=status.HTTP_400_BAD_REQUEST)
        team_req = get_object_or_404(TeamRequest, pk=req_id)
        updated = decline_team_request(team_req, actor=request.user)
        ntf.is_read = True
        ntf.save(update_fields=['is_read'])
        return Response(TeamRequestSerializer(updated).data)
