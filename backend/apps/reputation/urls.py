from django.urls import path

from apps.reputation.views import (
    MyHistoryView,
    MyPortfolioPdfView,
    RatableMembersView,
    RatingCreateView,
    UserReputationView,
)

urlpatterns = [
    path('users/<int:user_id>/reputation/', UserReputationView.as_view(), name='user-reputation'),
    path('ratings/', RatingCreateView.as_view(), name='rating-create'),
    path('teams/<int:team_id>/ratable-members/', RatableMembersView.as_view(), name='ratable-members'),
    path('users/me/history/', MyHistoryView.as_view(), name='my-history'),
    path('users/me/portfolio.pdf', MyPortfolioPdfView.as_view(), name='my-portfolio-pdf'),
]
