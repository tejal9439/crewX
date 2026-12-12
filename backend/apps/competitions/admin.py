from django.contrib import admin
from .models import Competition


@admin.register(Competition)
class CompetitionAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'organizer', 'category', 'mode', 'registration_deadline', 'status', 'featured')
    list_filter = ('category', 'mode', 'featured')
    search_fields = ('title', 'slug', 'organizer', 'category')
    prepopulated_fields = {'slug': ('title',)}
