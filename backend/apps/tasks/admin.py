from django.contrib import admin
from .models import Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'team', 'status', 'priority', 'assignee', 'deadline', 'order')
    list_filter = ('status', 'priority', 'team')
    search_fields = ('title', 'description', 'team__name', 'assignee__email')
