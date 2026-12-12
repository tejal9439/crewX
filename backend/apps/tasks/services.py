from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.accounts.models import User
from apps.notifications.services import notify_task_assigned
from apps.teams.models import Team
from .models import Task


def normalize_status(value: str) -> str:
    v = (value or 'todo').strip().lower().replace('-', '_')
    if v in (Task.Status.TODO, Task.Status.IN_PROGRESS, Task.Status.DONE):
        return v
    raise ValidationError({'status': 'Status must be todo, in_progress, or done.'})


def normalize_priority(value: str) -> str:
    v = (value or 'medium').strip().lower()
    if v in (Task.Priority.LOW, Task.Priority.MEDIUM, Task.Priority.HIGH):
        return v
    raise ValidationError({'priority': 'Priority must be low, medium, or high.'})


def _validate_assignee(team: Team, assignee: User | None) -> None:
    if assignee is not None and not team.members.filter(user_id=assignee.id).exists():
        raise ValidationError({'assignee': 'Assignee must be a member of the team.'})


@transaction.atomic
def create_task(team: Team, creator: User, data: dict) -> Task:
    assignee = data.get('assignee')
    _validate_assignee(team, assignee)
    status_val = normalize_status(data.get('status', Task.Status.TODO))
    priority_val = normalize_priority(data.get('priority', Task.Priority.MEDIUM))

    next_order = (
        Task.objects.filter(team=team, status=status_val).count()
        if data.get('order') is None
        else int(data['order'])
    )

    task = Task.objects.create(
        team=team,
        title=data['title'].strip(),
        description=data.get('description', '').strip(),
        status=status_val,
        priority=priority_val,
        assignee=assignee,
        deadline=data.get('deadline'),
        completed_at=timezone.now() if status_val == Task.Status.DONE else None,
        order=next_order,
        tags=data.get('tags', []),
        created_by=creator,
    )

    if assignee and assignee.id != creator.id:
        notify_task_assigned(task)
    if status_val == Task.Status.DONE and assignee:
        from apps.reputation.services import recalculate_reputation
        recalculate_reputation(assignee)

    return task


@transaction.atomic
def move_task(task: Task, new_status: str, new_order: int | None = None) -> Task:
    target_status = normalize_status(new_status)
    old_status = task.status

    siblings = list(
        Task.objects.filter(team_id=task.team_id, status=target_status)
        .exclude(pk=task.pk)
        .order_by('order', 'id')
    )
    if new_order is None:
        insert_idx = len(siblings)
    else:
        insert_idx = max(0, min(int(new_order), len(siblings)))

    siblings.insert(insert_idx, task)
    task.status = target_status
    if target_status == Task.Status.DONE and old_status != Task.Status.DONE:
        task.completed_at = timezone.now()
    elif target_status != Task.Status.DONE:
        task.completed_at = None

    for idx, item in enumerate(siblings):
        item.order = idx
        if item.pk == task.pk:
            item.save(update_fields=['status', 'order', 'completed_at', 'updated_at'])
        else:
            item.save(update_fields=['order'])

    if task.assignee and (old_status != target_status) and (
        old_status == Task.Status.DONE or target_status == Task.Status.DONE
    ):
        from apps.reputation.services import recalculate_reputation
        recalculate_reputation(task.assignee)

    return task
