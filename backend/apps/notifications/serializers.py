from rest_framework import serializers
from apps.core.utils import format_relative_time
from .models import Notification

TYPE_ACCENTS = {
    'invite': '#2563eb',
    'request': '#0284c7',
    'task': '#10b981',
    'chat': '#8b5cf6',
    'rating': '#eab308',
    'system': '#f97316',
}


class NotificationSerializer(serializers.ModelSerializer):
    message = serializers.CharField(source='body', read_only=True)
    read = serializers.BooleanField(source='is_read', read_only=True)
    timestamp = serializers.SerializerMethodField()
    actionable = serializers.SerializerMethodField()
    accent = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = (
            'id',
            'type',
            'title',
            'body',
            'message',
            'data',
            'is_read',
            'read',
            'actionable',
            'accent',
            'timestamp',
            'created_at',
        )

    def get_timestamp(self, obj):
        return format_relative_time(obj.created_at)

    def get_actionable(self, obj):
        return obj.type in ('invite', 'request', 'task') and not obj.is_read

    def get_accent(self, obj):
        return TYPE_ACCENTS.get(obj.type, '#ff4500')
