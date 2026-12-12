from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import CharFilter, FilterSet
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.teams.models import Team
from apps.teams.serializers import TeamListSerializer
from .models import Competition
from .permissions import IsAdminOrReadOnly
from .serializers import CompetitionSerializer
from .services import filter_competitions_by_status


class CompetitionFilterSet(FilterSet):
    category = CharFilter(field_name='category', lookup_expr='icontains')
    team_size = CharFilter(method='filter_team_size')
    status = CharFilter(method='filter_status')
    mode = CharFilter(field_name='mode', lookup_expr='iexact')

    class Meta:
        model = Competition
        fields = ['category', 'team_size', 'status', 'mode', 'featured']

    def filter_team_size(self, queryset, name, value):
        v = value.strip()
        if v == '1-3':
            return queryset.filter(team_size_max__lte=3)
        if v == '4':
            return queryset.filter(team_size_max=4)
        if v == '6':
            return queryset.filter(team_size_min=6)
        if v.isdigit():
            n = int(v)
            return queryset.filter(team_size_min__lte=n, team_size_max__gte=n)
        return queryset

    def filter_status(self, queryset, name, value):
        return filter_competitions_by_status(queryset, value)


class CompetitionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = CompetitionSerializer
    filterset_class = CompetitionFilterSet
    search_fields = ['title', 'organizer', 'description', 'category', 'location']
    ordering_fields = ['registration_deadline', 'team_size_max', 'created_at', 'title']
    ordering = ['registration_deadline']

    def get_queryset(self):
        return Competition.objects.annotate(
            teams_count=Count('teams', distinct=True),
            open_roles_count=Count('teams__roles', filter=Q(teams__roles__filled_by__isnull=True), distinct=True),
        )

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_url_kwarg or self.lookup_field)
        qs = self.filter_queryset(self.get_queryset())
        if str(lookup).isdigit():
            obj = get_object_or_404(qs, pk=int(lookup))
        else:
            obj = get_object_or_404(qs, slug=lookup)
        self.check_object_permissions(self.request, obj)
        return obj

    @action(detail=True, methods=['get'], url_path='teams')
    def teams(self, request, pk=None):
        competition = self.get_object()
        teams_qs = (
            Team.objects.filter(competition=competition)
            .select_related('competition', 'leader')
            .prefetch_related('members__user', 'roles__required_skills', 'tasks')
        )
        page = self.paginate_queryset(teams_qs)
        if page is not None:
            serializer = TeamListSerializer(page, many=True, context={'request': request})
            return self.get_paginated_response(serializer.data)
        return Response(TeamListSerializer(teams_qs, many=True, context={'request': request}).data)
