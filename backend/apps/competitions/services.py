from datetime import timedelta
from django.utils import timezone


def filter_competitions_by_status(queryset, status_value: str):
    today = timezone.localdate()
    val = status_value.strip().lower()
    if val == 'closed':
        return queryset.filter(registration_deadline__lt=today)
    if val in ('closing soon', 'closing_soon'):
        return queryset.filter(
            registration_deadline__gte=today,
            registration_deadline__lte=today + timedelta(days=7),
        )
    if val == 'open':
        return queryset.filter(registration_deadline__gt=today + timedelta(days=7))
    return queryset
