from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.reputation.models import Rating, ReputationScore
from apps.reputation.serializers import (
    RatingCreateSerializer,
    RatingSerializer,
    ReputationScoreSerializer,
)
from apps.reputation.services import (
    generate_portfolio_pdf,
    get_ratable_members,
    get_user_history,
    recalculate_reputation,
    submit_rating,
)
from apps.teams.models import Team


class UserReputationView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, user_id):
        user = get_object_or_404(User, pk=user_id, is_active=True)
        score = ReputationScore.objects.filter(user=user).first()
        if score is None:
            score = recalculate_reputation(user)
        recent_ratings = (
            Rating.objects.filter(ratee=user)
            .select_related('rater', 'ratee', 'team')
            .order_by('-created_at')[:10]
        )
        return Response(
            {
                'score': ReputationScoreSerializer(score).data,
                'recent_ratings': RatingSerializer(recent_ratings, many=True).data,
            }
        )


class RatingCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = RatingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        rating = submit_rating(
            rater=request.user,
            ratee=data['ratee'],
            team=data['team'],
            scores={
                'communication': data['communication'],
                'technical_skill': data['technical_skill'],
                'teamwork': data['teamwork'],
                'leadership': data['leadership'],
                'punctuality': data['punctuality'],
            },
            comment=data.get('comment', ''),
        )
        return Response(RatingSerializer(rating).data, status=status.HTTP_201_CREATED)


class RatableMembersView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, team_id):
        team = get_object_or_404(Team, pk=team_id)
        members = get_ratable_members(request.user, team)
        return Response({'team_id': team.id, 'team_name': team.name, 'members': members})


class MyHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(get_user_history(request.user))


class MyPortfolioPdfView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        pdf_bytes = generate_portfolio_pdf(request.user)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        filename = f"crewx-portfolio-{request.user.id}.pdf"
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
