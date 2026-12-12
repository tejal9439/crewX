from django.conf import settings
from django.db import models

from apps.teams.models import Team


class Message(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages'
    )
    content = models.TextField()
    is_nudge = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['created_at', 'id']
        indexes = [
            models.Index(fields=['team', 'created_at']),
        ]

    def __str__(self):
        return f'{self.sender.full_name} @ {self.team.name}: {self.content[:40]}'


class MessageReadState(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='chat_read_states'
    )
    team = models.ForeignKey(
        Team, on_delete=models.CASCADE, related_name='message_read_states'
    )
    last_read_message = models.ForeignKey(
        Message, on_delete=models.SET_NULL, null=True, blank=True
    )
    last_read_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'team')

    def __str__(self):
        return f'{self.user.email} read {self.team.name} @ {self.last_read_at}'
