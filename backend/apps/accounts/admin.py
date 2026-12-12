from django.contrib.auth import admin as auth_admin
from django.contrib import admin

from .models import Skill, User, UserSkill


class UserSkillInline(admin.TabularInline):
    model = UserSkill
    extra = 1


@admin.register(User)
class UserAdmin(auth_admin.UserAdmin):
    model = User
    list_display = ('email', 'full_name', 'role_title', 'university', 'experience_level', 'is_available', 'is_staff')
    list_filter = ('is_available', 'experience_level', 'gender', 'is_staff')
    search_fields = ('email', 'full_name', 'university', 'role_title', 'github_username')
    ordering = ('-created_at',)
    inlines = [UserSkillInline]

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Profile', {'fields': ('full_name', 'handle', 'role_title', 'preferred_role', 'university', 'university_id', 'location', 'github_username', 'linkedin_url', 'gender', 'bio', 'avatar_style')}),
        ('Experience & Availability', {'fields': ('experience_level', 'experience_years', 'is_available')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Timestamps', {'fields': ('last_login', 'created_at')}),
    )
    readonly_fields = ('created_at', 'last_login')
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'full_name', 'password1', 'password2'),
        }),
    )


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('name', 'category')
    list_filter = ('category',)
    search_fields = ('name',)


@admin.register(UserSkill)
class UserSkillAdmin(admin.ModelAdmin):
    list_display = ('user', 'skill', 'proficiency', 'years')
    list_filter = ('proficiency',)
    search_fields = ('user__email', 'skill__name')
