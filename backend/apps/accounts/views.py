from django.db.models import Q
from django_filters.rest_framework import BaseInFilter, CharFilter, FilterSet
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .models import Skill, User
from .serializers import (
    AvailabilityUpdateSerializer,
    ChangePasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    SkillSerializer,
    UserProfileUpdateSerializer,
    UserPublicSerializer,
    UserSkillCreateSerializer,
    UserSkillSerializer,
)
from .services import (
    add_user_skill,
    get_tokens_for_user,
    github_oauth_exchange,
    register_user,
    remove_user_skill,
)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    @extend_schema(request=RegisterSerializer, responses={201: UserPublicSerializer})
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, tokens = register_user(serializer.validated_data)
        return Response(
            {**tokens, 'user': UserPublicSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    @extend_schema(request=LoginSerializer, responses={200: UserPublicSerializer})
    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = get_tokens_for_user(user)
        return Response({**tokens, 'user': UserPublicSerializer(user).data})


class ThrottledTokenRefreshView(TokenRefreshView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=dict, responses={205: dict})
    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass
        return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_205_RESET_CONTENT)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: UserPublicSerializer})
    def get(self, request):
        user = (
            User.objects.select_related('reputation_score')
            .prefetch_related('user_skills__skill', 'team_memberships')
            .get(pk=request.user.pk)
        )
        return Response(UserPublicSerializer(user).data)

    @extend_schema(request=UserProfileUpdateSerializer, responses={200: UserPublicSerializer})
    def patch(self, request):
        serializer = UserProfileUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserPublicSerializer(request.user).data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=ChangePasswordSerializer, responses={200: dict})
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        return Response({'detail': 'Password updated successfully.'})


class GitHubOAuthView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    @extend_schema(request=dict, responses={200: dict})
    def post(self, request):
        code = request.data.get('code', 'dev_code')
        mock_email = request.data.get('email', '')
        mock_name = request.data.get('name', '')
        user, tokens = github_oauth_exchange(code=code, mock_email=mock_email, mock_name=mock_name)
        return Response({**tokens, 'user': UserPublicSerializer(user).data})


class SkillListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    search_fields = ['name', 'category']
    filterset_fields = ['category']


class MeSkillsView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: UserSkillSerializer(many=True)})
    def get(self, request):
        qs = request.user.user_skills.select_related('skill').all()
        return Response(UserSkillSerializer(qs, many=True).data)

    @extend_schema(request=UserSkillCreateSerializer, responses={201: UserSkillSerializer})
    def post(self, request):
        serializer = UserSkillCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_skill = add_user_skill(
            user=request.user,
            skill_name=serializer.validated_data['name'],
            proficiency=serializer.validated_data['proficiency'],
            category=serializer.validated_data['category'],
            years=serializer.validated_data['years'],
        )
        return Response(UserSkillSerializer(user_skill).data, status=status.HTTP_201_CREATED)


class MeSkillDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, skill_id):
        remove_user_skill(request.user, skill_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeAvailabilityView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=AvailabilityUpdateSerializer, responses={200: UserPublicSerializer})
    def patch(self, request):
        serializer = AvailabilityUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request.user.is_available = serializer.validated_data['is_available']
        request.user.save(update_fields=['is_available'])
        return Response(UserPublicSerializer(request.user).data)


class UserFilterSet(FilterSet):
    skill = CharFilter(method='filter_skill')
    role = CharFilter(field_name='role_title', lookup_expr='icontains')
    experience = CharFilter(field_name='experience_level', lookup_expr='iexact')
    availability = CharFilter(method='filter_availability')
    gender = CharFilter(field_name='gender', lookup_expr='iexact')

    class Meta:
        model = User
        fields = ['skill', 'role', 'experience', 'availability', 'gender']

    def filter_skill(self, queryset, name, value):
        return queryset.filter(user_skills__skill__name__icontains=value).distinct()

    def filter_availability(self, queryset, name, value):
        v = value.strip().lower()
        if v in ('true', '1', 'looking for squad', 'available'):
            return queryset.filter(is_available=True)
        if v in ('false', '0', 'in active squad', 'unavailable'):
            return queryset.filter(is_available=False)
        return queryset


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = UserPublicSerializer
    filterset_class = UserFilterSet
    search_fields = ['full_name', 'handle', 'role_title', 'university', 'bio', 'user_skills__skill__name']
    ordering_fields = ['experience_years', 'created_at', 'reputation_score__overall_score']
    ordering = ['-reputation_score__overall_score', '-experience_years']

    def get_queryset(self):
        return (
            User.objects.filter(is_active=True)
            .select_related('reputation_score')
            .prefetch_related('user_skills__skill', 'team_memberships')
            .distinct()
        )
