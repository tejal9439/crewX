from datetime import timedelta
from django.utils import timezone
from .models import Notification


def create_notification(user, notification_type: str, title: str, body: str, data: dict | None = None) -> Notification:
    return Notification.objects.create(
        user=user,
        type=notification_type,
        title=title,
        body=body,
        data=data or {},
    )


def notify_task_assigned(task) -> Notification | None:
    if not task.assignee_id:
        return None
    return create_notification(
        user=task.assignee,
        notification_type=Notification.Type.TASK,
        title='New Task Assigned',
        body=f'{task.created_by.full_name} assigned you "{task.title}" in {task.team.name}.',
        data={'task_id': task.id, 'team_id': task.team_id},
    )


def notify_new_rating(rating) -> Notification:
    avg = round(
        (
            rating.communication
            + rating.technical_skill
            + rating.teamwork
            + rating.leadership
            + rating.punctuality
        )
        / 5.0,
        1,
    )
    return create_notification(
        user=rating.ratee,
        notification_type=Notification.Type.RATING,
        title='Teammate Rating Received',
        body=f'{rating.rater.full_name} rated your sprint performance {avg}/5 stars.',
        data={'rating_id': rating.id, 'team_id': rating.team_id, 'rater_id': rating.rater_id},
    )


def send_upcoming_deadline_reminders() -> int:
    """Create notifications for incomplete tasks whose deadline is within 24 hours."""
    from apps.tasks.models import Task

    today = timezone.localdate()
    tomorrow = today + timedelta(days=1)
    tasks = (
        Task.objects.filter(
            assignee__isnull=False,
            deadline__gte=today,
            deadline__lte=tomorrow,
        )
        .exclude(status=Task.Status.DONE)
        .select_related('assignee', 'team')
    )

    created_count = 0
    since = timezone.now() - timedelta(hours=24)
    for task in tasks:
        already_sent = Notification.objects.filter(
            user=task.assignee,
            type=Notification.Type.TASK,
            created_at__gte=since,
            data__task_id=task.id,
            title__startswith='Task Deadline',
        ).exists()
        if already_sent:
            continue
        create_notification(
            user=task.assignee,
            notification_type=Notification.Type.TASK,
            title='Task Deadline Within 24h',
            body=f'"{task.title}" in {task.team.name} is due on {task.deadline}.',
            data={'task_id': task.id, 'team_id': task.team_id, 'deadline': str(task.deadline)},
        )
        created_count += 1
    return created_count
