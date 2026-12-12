from django.contrib import admin

from apps.reputation.models import Rating, ReputationScore


@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'rater',
        'ratee',
        'team',
        'communication',
        'technical_skill',
        'teamwork',
        'leadership',
        'punctuality',
        'created_at',
    )
    list_filter = ('team',)
    search_fields = ('rater__email', 'ratee__email', 'team__name')


@admin.register(ReputationScore)
class ReputationScoreAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'user',
        'overall_score',
        'delivery_reliability',
        'ratings_count',
        'updated_at',
    )
    search_fields = ('user__email', 'user__full_name')
