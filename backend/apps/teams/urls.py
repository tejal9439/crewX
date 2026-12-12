from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    TeamRequestAcceptView,
    TeamRequestDeclineView,
    TeamRequestListCreateView,
    TeamRoleDetailView,
    TeamViewSet,
)

router = DefaultRouter()
router.register(r'teams', TeamViewSet, basename='team')

urlpatterns = [
    path('teams/<int:team_id>/roles/<int:role_id>/', TeamRoleDetailView.as_view(), name='team-role-detail'),
    path('requests/', TeamRequestListCreateView.as_view(), name='team-requests'),
    path('requests/<int:request_id>/accept/', TeamRequestAcceptView.as_view(), name='team-request-accept'),
    path('requests/<int:request_id>/decline/', TeamRequestDeclineView.as_view(), name='team-request-decline'),
    path('', include(router.urls)),
]
