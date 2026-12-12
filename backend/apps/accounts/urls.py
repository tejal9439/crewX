from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ChangePasswordView,
    GitHubOAuthView,
    LoginView,
    LogoutView,
    MeAvailabilityView,
    MeSkillDeleteView,
    MeSkillsView,
    MeView,
    RegisterView,
    SkillListView,
    ThrottledTokenRefreshView,
    UserViewSet,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/refresh/', ThrottledTokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/logout/', LogoutView.as_view(), name='auth-logout'),
    path('auth/me/', MeView.as_view(), name='auth-me'),
    path('auth/user/', MeView.as_view(), name='auth-user-alias'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='auth-change-password'),
    path('auth/github/', GitHubOAuthView.as_view(), name='auth-github'),
    path('skills/', SkillListView.as_view(), name='skills-list'),
    path('users/me/skills/', MeSkillsView.as_view(), name='me-skills'),
    path('users/me/skills/<int:skill_id>/', MeSkillDeleteView.as_view(), name='me-skill-delete'),
    path('users/me/availability/', MeAvailabilityView.as_view(), name='me-availability'),
    path('', include(router.urls)),
]
