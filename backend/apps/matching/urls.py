from django.urls import path
from .views import MyRecommendationsView, SynergyScoreView, TeamRecommendationsView

urlpatterns = [
    path('recommendations/', MyRecommendationsView.as_view(), name='my-recommendations'),
    path('teams/<int:team_id>/recommendations/', TeamRecommendationsView.as_view(), name='team-recommendations'),
    path('teams/<int:team_id>/recommended/', TeamRecommendationsView.as_view(), name='team-recommended-alias'),
    path('matching/score/', SynergyScoreView.as_view(), name='matching-score'),
]
