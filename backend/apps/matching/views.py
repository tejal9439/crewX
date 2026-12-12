from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.teams.models import Team
from .serializers import SynergyScoreQuerySerializer
from .services import recommend_teammates, synergy


class MyRecommendationsView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: list})
    def get(self, request):
        results = recommend_teammates(request.user)
        return Response(results)


class TeamRecommendationsView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: list})
    def get(self, request, team_id):
        team = get_object_or_404(
            Team.objects.select_related('competition', 'leader').prefetch_related(
                'members__user__user_skills__skill', 'roles__required_skills'
            ),
            pk=team_id,
        )
        return Response(recommend_teammates(team))


class SynergyScoreView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(parameters=[SynergyScoreQuerySerializer], responses={200: dict})
    def get(self, request):
        serializer = SynergyScoreQuerySerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        team = get_object_or_404(
            Team.objects.select_related('competition', 'leader').prefetch_related(
                'members__user__user_skills__skill', 'roles__required_skills'
            ),
            pk=serializer.validated_data['team'],
        )
        candidate = get_object_or_404(
            User.objects.select_related('reputation_score').prefetch_related('user_skills__skill'),
            pk=serializer.validated_data['user'],
        )
        return Response(synergy(team, candidate))
