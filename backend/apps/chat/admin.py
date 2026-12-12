from django.contrib import admin
from .models import Message, MessageReadState


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('team', 'sender', 'content', 'is_nudge', 'created_at')
    list_filter = ('is_nudge', 'team')
    search_fields = ('content', 'sender__email', 'team__name')


@admin.register(MessageReadState)
class MessageReadStateAdmin(admin.ModelAdmin):
    list_display = ('user', 'team', 'last_read_at')
