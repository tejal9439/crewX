from rest_framework import serializers

from apps.accounts.models import User
from .models import Task
from .services import normalize_priority, normalize_status


class TaskSerializer(serializers.ModelSerializer):
    teamId = serializers.IntegerField(source='team_id', read_only=True)
    squadName = serializers.CharField(source='team.name', read_only=True)
    assigneeId = serializers.IntegerField(source='assignee_id', read_only=True, default=None)
    assigneeName = serializers.CharField(source='assignee.full_name', read_only=True, default='')
    priorityDisplay = serializers.CharField(source='get_priority_display', read_only=True)
    frontendStatus = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            'id',
            'team',
            'teamId',
            'squadName',
            'title',
            'description',
            'status',
            'frontendStatus',
            'priority',
            'priorityDisplay',
            'assignee',
            'assigneeId',
            'assigneeName',
            'deadline',
            'completed_at',
            'order',
            'tags',
            'created_by',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'team', 'created_by', 'completed_at', 'created_at', 'updated_at')

    def get_frontendStatus(self, obj):
        return 'in-progress' if obj.status == Task.Status.IN_PROGRESS else obj.status


class TaskCreateUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, allow_blank=True, default='')
    status = serializers.CharField(required=False, default='todo')
    priority = serializers.CharField(required=False, default='medium')
    assignee = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), required=False, allow_null=True
    )
    deadline = serializers.DateField(required=False, allow_null=True)
    order = serializers.IntegerField(required=False, allow_null=True, min_value=0)
    tags = serializers.ListField(required=False, default=list)

    def validate_status(self, value):
        return normalize_status(value)

    def validate_priority(self, value):
        return normalize_priority(value)


class TaskMoveSerializer(serializers.Serializer):
    status = serializers.CharField()
    order = serializers.IntegerField(required=False, allow_null=True, min_value=0)

    def validate_status(self, value):
        return normalize_status(value)
