from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Type(models.TextChoices):
        INVITE = 'invite', 'Invite'
        REQUEST = 'request', 'Request'
        TASK = 'task', 'Task'
        CHAT = 'chat', 'Chat'
        SYSTEM = 'system', 'System'
        RATING = 'rating', 'Rating'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications'
    )
    type = models.CharField(max_length=20, choices=Type.choices, default=Type.SYSTEM, db_index=True)
    title = models.CharField(max_length=180)
    body = models.TextField()
    data = models.JSONField(default=dict, blank=True)
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', 'created_at']),
            models.Index(fields=['user', 'type']),
        ]

    def __str__(self):
        return f'[{self.type}] {self.title} -> {self.user.email}'
