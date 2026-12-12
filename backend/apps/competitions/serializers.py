from rest_framework import serializers
from .models import Competition


class CompetitionSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='slug', read_only=True)
    numeric_id = serializers.IntegerField(source='pk', read_only=True)
    status = serializers.CharField(read_only=True)
    teamSize = serializers.SerializerMethodField()
    quotaRule = serializers.CharField(source='quota_rule_text', read_only=True)
    quotaFemaleRequired = serializers.BooleanField(source='quota_female_required', read_only=True)
    minMembers = serializers.IntegerField(source='team_size_min', read_only=True)
    maxMembers = serializers.IntegerField(source='team_size_max', read_only=True)
    deadline = serializers.DateField(source='registration_deadline', read_only=True)
    prizePool = serializers.CharField(source='prize', read_only=True)
    activeTeamsCount = serializers.SerializerMethodField()
    openPositionsCount = serializers.SerializerMethodField()

    class Meta:
        model = Competition
        fields = (
            'id',
            'numeric_id',
            'slug',
            'title',
            'organizer',
            'category',
            'description',
            'mode',
            'location',
            'team_size_min',
            'team_size_max',
            'minMembers',
            'maxMembers',
            'teamSize',
            'registration_deadline',
            'deadline',
            'start_date',
            'end_date',
            'prize',
            'prizePool',
            'website_url',
            'status',
            'quota_rules',
            'quotaRule',
            'quotaFemaleRequired',
            'tags',
            'accent',
            'featured',
            'activeTeamsCount',
            'openPositionsCount',
        )

    def get_teamSize(self, obj):
        if obj.team_size_min == obj.team_size_max:
            return f'{obj.team_size_max} Members Mandatory'
        return f'{obj.team_size_min} - {obj.team_size_max} Members'

    def get_activeTeamsCount(self, obj):
        return getattr(obj, 'teams_count', obj.teams.count())

    def get_openPositionsCount(self, obj):
        if hasattr(obj, 'open_roles_count'):
            return obj.open_roles_count
        return sum(t.roles.filter(filled_by__isnull=True).count() for t in obj.teams.all())
