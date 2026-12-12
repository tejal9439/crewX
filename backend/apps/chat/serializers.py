from django.utils import timezone
from rest_framework import serializers
from .models import Message


class MessageSerializer(serializers.ModelSerializer):
    teamId = serializers.IntegerField(source='team_id', read_only=True)
    senderId = serializers.IntegerField(source='sender_id', read_only=True)
    senderName = serializers.CharField(source='sender.full_name', read_only=True)
    text = serializers.CharField(source='content', read_only=True)
    isNudge = serializers.BooleanField(source='is_nudge', read_only=True)
    timestamp = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = (
            'id',
            'team',
            'teamId',
            'sender',
            'senderId',
            'senderName',
            'content',
            'text',
            'is_nudge',
            'isNudge',
            'timestamp',
            'created_at',
        )

    def get_timestamp(self, obj):
        return timezone.localtime(obj.created_at).strftime('%I:%M %p')


class MessageCreateSerializer(serializers.Serializer):
    content = serializers.CharField(required=False, allow_blank=True)
    text = serializers.CharField(required=False, allow_blank=True)
    is_nudge = serializers.BooleanField(required=False, default=False)
    isNudge = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        body = (attrs.get('content') or attrs.get('text') or '').strip()
        if not body:
            raise serializers.ValidationError({'content': 'Message content cannot be empty.'})
        attrs['resolved_content'] = body
        attrs['resolved_nudge'] = bool(attrs.get('is_nudge') or attrs.get('isNudge'))
        return attrs
