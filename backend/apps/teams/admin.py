from django.contrib import admin
from .models import Team, TeamMember, TeamRequest, TeamRole


class TeamRoleInline(admin.TabularInline):
    model = TeamRole
    extra = 1


class TeamMemberInline(admin.TabularInline):
    model = TeamMember
    extra = 1


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('name', 'competition', 'leader', 'join_policy', 'status', 'created_at')
    list_filter = ('join_policy', 'status', 'competition')
    search_fields = ('name', 'leader__email', 'competition__title')
    inlines = [TeamRoleInline, TeamMemberInline]


@admin.register(TeamRole)
class TeamRoleAdmin(admin.ModelAdmin):
    list_display = ('title', 'team', 'filled_by')
    search_fields = ('title', 'team__name')


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ('team', 'user', 'role', 'joined_at')
    search_fields = ('team__name', 'user__email', 'role')


@admin.register(TeamRequest)
class TeamRequestAdmin(admin.ModelAdmin):
    list_display = ('request_type', 'team', 'from_user', 'to_user', 'status', 'created_at')
    list_filter = ('request_type', 'status')
    search_fields = ('team__name', 'from_user__email', 'to_user__email')
