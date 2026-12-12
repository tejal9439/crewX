from django.utils import timezone

PROFICIENCY_LABELS = {
    1: 'Beginner',
    2: 'Intermediate',
    3: 'Advanced',
    4: 'Expert',
    5: 'Expert',
}

LABEL_TO_PROFICIENCY = {
    'beginner': 1,
    'intermediate': 2,
    'advanced': 3,
    'expert': 5,
}


def proficiency_to_label(value: int) -> str:
    return PROFICIENCY_LABELS.get(int(value), 'Intermediate')


def label_to_proficiency(value) -> int:
    if isinstance(value, int):
        return max(1, min(5, value))
    if isinstance(value, str):
        if value.isdigit():
            return max(1, min(5, int(value)))
        return LABEL_TO_PROFICIENCY.get(value.strip().lower(), 3)
    return 3


def format_relative_time(dt) -> str:
    if not dt:
        return 'Just now'
    now = timezone.now()
    diff = now - dt
    seconds = int(diff.total_seconds())
    if seconds < 60:
        return 'Just now'
    if seconds < 3600:
        return f'{seconds // 60}m ago'
    if seconds < 86400:
        return f'{seconds // 3600}h ago'
    return f'{seconds // 86400}d ago'
