from rest_framework import serializers

from .models import Team, TeamMember, TeamRequest, TeamRole
from .services import validate_team_quota


class TeamRoleSerializer(serializers.ModelSerializer):
    required_skills = serializers.SerializerMethodField()
    filled_by_name = serializers.CharField(source='filled_by.full_name', read_only=True, default=None)
    is_open = serializers.BooleanField(read_only=True)

    class Meta:
        model = TeamRole
        fields = ('id', 'title', 'required_skills', 'filled_by', 'filled_by_name', 'is_open')

    def get_required_skills(self, obj):
        return [s.name for s in obj.required_skills.all()]


class TeamRoleCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=150)
    required_skills = serializers.ListField(required=False, default=list)


class TeamMemberSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    name = serializers.CharField(source='user.full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    gender = serializers.CharField(source='user.gender', read_only=True)
    isCaptain = serializers.SerializerMethodField()

    class Meta:
        model = TeamMember
        fields = ('id', 'user_id', 'name', 'email', 'role', 'gender', 'isCaptain', 'joined_at')

    def get_isCaptain(self, obj):
        return obj.user_id == obj.team.leader_id


class TeamListSerializer(serializers.ModelSerializer):
    tagline = serializers.CharField(source='description', read_only=True)
    competitionId = serializers.CharField(source='competition.slug', read_only=True)
    competitionTitle = serializers.CharField(source='competition.title', read_only=True)
    captainId = serializers.IntegerField(source='leader.id', read_only=True)
    captainName = serializers.CharField(source='leader.full_name', read_only=True)
    avatarSeed = serializers.CharField(source='name', read_only=True)
    membersCount = serializers.SerializerMethodField()
    maxMembers = serializers.SerializerMethodField()
    femaleQuotaMet = serializers.SerializerMethodField()
    quotaRule = serializers.SerializerMethodField()
    quotaProgress = serializers.SerializerMethodField()
    joinPolicy = serializers.CharField(source='get_join_policy_display', read_only=True)
    sprintProgress = serializers.SerializerMethodField()
    vacantRoles = serializers.SerializerMethodField()
    requiredSkills = serializers.SerializerMethodField()
    members = serializers.SerializerMethodField()

    class Meta:
        model = Team
        fields = (
            'id',
            'name',
            'description',
            'tagline',
            'competition',
            'competitionId',
            'competitionTitle',
            'leader',
            'captainId',
            'captainName',
            'avatarSeed',
            'accent',
            'join_policy',
            'joinPolicy',
            'status',
            'tags',
            'membersCount',
            'maxMembers',
            'femaleQuotaMet',
            'quotaRule',
            'quotaProgress',
            'sprintProgress',
            'vacantRoles',
            'requiredSkills',
            'members',
            'created_at',
        )

    def _quota(self, obj):
        if not hasattr(obj, '_cached_quota'):
            obj._cached_quota = validate_team_quota(obj)
        return obj._cached_quota

    def get_membersCount(self, obj):
        return self._quota(obj)['current_members']

    def get_maxMembers(self, obj):
        return self._quota(obj)['max_members']

    def get_femaleQuotaMet(self, obj):
        return self._quota(obj)['female_quota_met']

    def get_quotaRule(self, obj):
        return self._quota(obj)['quota_rule_label']

    def get_quotaProgress(self, obj):
        return self._quota(obj)

    def get_sprintProgress(self, obj):
        tasks = list(obj.tasks.all())
        if not tasks:
            return 10
        done = sum(1 for t in tasks if t.status == 'done')
        return round((done / len(tasks)) * 100)

    def get_vacantRoles(self, obj):
        return [r.title for r in obj.roles.all() if r.filled_by_id is None]

    def get_requiredSkills(self, obj):
        skills = []
        seen = set()
        for r in obj.roles.all():
            if r.filled_by_id is None:
                for s in r.required_skills.all():
                    if s.name not in seen:
                        seen.add(s.name)
                        skills.append(s.name)
        return skills

    def get_members(self, obj):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return []
        if not any(m.user_id == user.id for m in obj.members.all()):
            return []
        return TeamMemberSerializer(obj.members.all(), many=True).data


class TeamDetailSerializer(TeamListSerializer):
    roles = TeamRoleSerializer(many=True, read_only=True)

    class Meta(TeamListSerializer.Meta):
        fields = TeamListSerializer.Meta.fields + ('roles',)


class TeamCreateSerializer(serializers.Serializer):
    competition = serializers.CharField(required=False)
    competitionId = serializers.CharField(required=False)
    name = serializers.CharField(max_length=150)
    description = serializers.CharField(required=False, allow_blank=True, default='')
    tagline = serializers.CharField(required=False, allow_blank=True, default='')
    join_policy = serializers.CharField(required=False, default='request')
    joinPolicy = serializers.CharField(required=False)
    accent = serializers.CharField(required=False, default='#2563eb')
    tags = serializers.ListField(required=False, default=list)
    roles = serializers.ListField(required=False, default=list)
    vacantRoles = serializers.ListField(required=False, default=list)
    requiredSkills = serializers.ListField(required=False, default=list)
    leader_role = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, attrs):
        if not attrs.get('competition') and not attrs.get('competitionId'):
            raise serializers.ValidationError({'competition': 'Target competition is required.'})
        if len(attrs['name'].strip()) < 3:
            raise serializers.ValidationError({'name': 'Squad name must be at least 3 characters.'})
        return attrs


class TeamUpdateSerializer(serializers.ModelSerializer):
    tagline = serializers.CharField(source='description', required=False)

    class Meta:
        model = Team
        fields = ('name', 'description', 'tagline', 'join_policy', 'status', 'accent', 'tags')


class TeamRequestSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source='team.name', read_only=True)
    from_user_name = serializers.CharField(source='from_user.full_name', read_only=True)
    to_user_name = serializers.CharField(source='to_user.full_name', read_only=True, default=None)

    class Meta:
        model = TeamRequest
        fields = (
            'id',
            'request_type',
            'team',
            'team_name',
            'from_user',
            'from_user_name',
            'to_user',
            'to_user_name',
            'role',
            'role_title',
            'message',
            'status',
            'created_at',
        )


class TeamInviteSerializer(serializers.Serializer):
    user_id = serializers.IntegerField(required=False)
    memberId = serializers.IntegerField(required=False)
    role_id = serializers.IntegerField(required=False, allow_null=True)
    role = serializers.CharField(required=False, allow_blank=True, default='')
    message = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, attrs):
        if not attrs.get('user_id') and not attrs.get('memberId'):
            raise serializers.ValidationError({'user_id': 'Target user ID is required.'})
        return attrs


class TeamJoinSerializer(serializers.Serializer):
    role_id = serializers.IntegerField(required=False, allow_null=True)
    role = serializers.CharField(required=False, allow_blank=True, default='')
    message = serializers.CharField(required=False, allow_blank=True, default='')


class TeamRequestCreateSerializer(serializers.Serializer):
    request_type = serializers.ChoiceField(choices=TeamRequest.RequestType.choices)
    team_id = serializers.IntegerField()
    to_user_id = serializers.IntegerField(required=False, allow_null=True)
    role_id = serializers.IntegerField(required=False, allow_null=True)
    role_title = serializers.CharField(required=False, allow_blank=True, default='')
    message = serializers.CharField(required=False, allow_blank=True, default='')
