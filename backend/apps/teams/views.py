from django.db.models import Q
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.core.permissions import IsTeamMember
from .models import Team, TeamRequest, TeamRole
from .permissions import IsTeamLeaderOrReadOnly
from .serializers import (
    TeamCreateSerializer,
    TeamDetailSerializer,
    TeamInviteSerializer,
    TeamJoinSerializer,
    TeamListSerializer,
    TeamMemberSerializer,
    TeamRequestCreateSerializer,
    TeamRequestSerializer,
    TeamRoleCreateSerializer,
    TeamRoleSerializer,
    TeamUpdateSerializer,
)
from .services import (
    accept_team_request,
    apply_to_join_team,
    create_team,
    create_team_role,
    decline_team_request,
    remove_or_leave_member,
    send_team_invite,
)


class TeamViewSet(viewsets.ModelViewSet):
    filterset_fields = ['competition', 'join_policy', 'status']
    search_fields = ['name', 'description', 'competition__title']
    ordering_fields = ['created_at', 'name']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [AllowAny()]
        if self.action in ('update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsTeamLeaderOrReadOnly()]
        if self.action == 'roster':
            return [IsAuthenticated(), IsTeamMember()]
        return [IsAuthenticated()]

    def get_queryset(self):
        return (
            Team.objects.select_related('competition', 'leader')
            .prefetch_related('members__user', 'roles__required_skills', 'roles__filled_by', 'tasks')
            .all()
        )

    def get_serializer_class(self):
        if self.action == 'list' or self.action == 'mine':
            return TeamListSerializer
        if self.action == 'create':
            return TeamCreateSerializer
        if self.action in ('update', 'partial_update'):
            return TeamUpdateSerializer
        return TeamDetailSerializer

    def create(self, request, *args, **kwargs):
        serializer = TeamCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        team = create_team(request.user, serializer.validated_data)
        team = self.get_queryset().get(pk=team.pk)
        return Response(
            TeamDetailSerializer(team, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def mine(self, request):
        qs = self.get_queryset().filter(members__user=request.user).distinct()
        page = self.paginate_queryset(qs)
        if page is not None:
            serializer = TeamListSerializer(page, many=True, context={'request': request})
            return self.get_paginated_response(serializer.data)
        return Response(TeamListSerializer(qs, many=True, context={'request': request}).data)

    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated, IsTeamMember])
    def roster(self, request, pk=None):
        team = self.get_object()
        members = team.members.select_related('user').all()
        return Response(TeamMemberSerializer(members, many=True).data)

    @action(detail=True, methods=['get', 'post'], url_path='roles')
    def roles(self, request, pk=None):
        team = self.get_object()
        if request.method == 'GET':
            return Response(TeamRoleSerializer(team.roles.prefetch_related('required_skills').all(), many=True).data)
        serializer = TeamRoleCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        role = create_team_role(
            team=team,
            actor=request.user,
            title=serializer.validated_data['title'],
            skill_names=serializer.validated_data['required_skills'],
        )
        return Response(TeamRoleSerializer(role).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='invite', permission_classes=[IsAuthenticated])
    def invite(self, request, pk=None):
        team = self.get_object()
        serializer = TeamInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_id = serializer.validated_data.get('user_id') or serializer.validated_data.get('memberId')
        to_user = get_object_or_404(User, pk=target_id)
        role = None
        if serializer.validated_data.get('role_id'):
            role = get_object_or_404(TeamRole, pk=serializer.validated_data['role_id'], team=team)
        req = send_team_invite(
            team=team,
            leader=request.user,
            to_user=to_user,
            role=role,
            role_title=serializer.validated_data.get('role', ''),
            message=serializer.validated_data.get('message', ''),
        )
        return Response(TeamRequestSerializer(req).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='join', permission_classes=[IsAuthenticated])
    def join(self, request, pk=None):
        team = self.get_object()
        serializer = TeamJoinSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        role = None
        if serializer.validated_data.get('role_id'):
            role = get_object_or_404(TeamRole, pk=serializer.validated_data['role_id'], team=team)
        req, auto_accepted = apply_to_join_team(
            team=team,
            applicant=request.user,
            role=role,
            role_title=serializer.validated_data.get('role', ''),
            message=serializer.validated_data.get('message', ''),
        )
        return Response(
            {'auto_accepted': auto_accepted, 'request': TeamRequestSerializer(req).data},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=['delete'], url_path=r'members/(?P<member_id>\d+)', permission_classes=[IsAuthenticated])
    def remove_member(self, request, pk=None, member_id=None):
        team = self.get_object()
        remove_or_leave_member(team=team, member_identifier=int(member_id), actor=request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeamRoleDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, team_id, role_id):
        role = get_object_or_404(TeamRole.objects.select_related('team'), pk=role_id, team_id=team_id)
        if role.team.leader_id != request.user.id:
            return Response({'detail': 'Only the team leader can edit roles.'}, status=status.HTTP_403_FORBIDDEN)
        if 'title' in request.data:
            role.title = str(request.data['title']).strip()
            role.save(update_fields=['title'])
        return Response(TeamRoleSerializer(role).data)

    def delete(self, request, team_id, role_id):
        role = get_object_or_404(TeamRole.objects.select_related('team'), pk=role_id, team_id=team_id)
        if role.team.leader_id != request.user.id:
            return Response({'detail': 'Only the team leader can delete roles.'}, status=status.HTTP_403_FORBIDDEN)
        role.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeamRequestListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TeamRequestSerializer
    filterset_fields = ['request_type', 'status', 'team']

    def get_queryset(self):
        user = self.request.user
        return (
            TeamRequest.objects.filter(
                Q(from_user=user) | Q(to_user=user) | Q(team__leader=user)
            )
            .select_related('team', 'from_user', 'to_user', 'role')
            .distinct()
        )

    def create(self, request, *args, **kwargs):
        serializer = TeamRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        team = get_object_or_404(Team.objects.select_related('competition', 'leader'), pk=data['team_id'])
        role = get_object_or_404(TeamRole, pk=data['role_id'], team=team) if data.get('role_id') else None

        if data['request_type'] == TeamRequest.RequestType.INVITE:
            to_user = get_object_or_404(User, pk=data.get('to_user_id'))
            req = send_team_invite(
                team=team,
                leader=request.user,
                to_user=to_user,
                role=role,
                role_title=data.get('role_title', ''),
                message=data.get('message', ''),
            )
        else:
            req, _ = apply_to_join_team(
                team=team,
                applicant=request.user,
                role=role,
                role_title=data.get('role_title', ''),
                message=data.get('message', ''),
            )
        return Response(TeamRequestSerializer(req).data, status=status.HTTP_201_CREATED)


class TeamRequestAcceptView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: TeamMemberSerializer})
    def post(self, request, request_id):
        req = get_object_or_404(TeamRequest, pk=request_id)
        member = accept_team_request(req, actor=request.user)
        return Response(TeamMemberSerializer(member).data)


class TeamRequestDeclineView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: TeamRequestSerializer})
    def post(self, request, request_id):
        req = get_object_or_404(TeamRequest, pk=request_id)
        updated = decline_team_request(req, actor=request.user)
        return Response(TeamRequestSerializer(updated).data)
