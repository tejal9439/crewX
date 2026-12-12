from django.conf import settings
from django.db import models

from apps.accounts.models import Skill
from apps.competitions.models import Competition


class Team(models.Model):
    class JoinPolicy(models.TextChoices):
        OPEN = 'open', 'Open'
        REQUEST = 'request', 'Request to Join'
        INVITE_ONLY = 'invite_only', 'Invite Only'

    class Status(models.TextChoices):
        FORMING = 'forming', 'Forming'
        FULL = 'full', 'Full'
        SUBMITTED = 'submitted', 'Submitted'

    competition = models.ForeignKey(
        Competition, on_delete=models.CASCADE, related_name='teams'
    )
    name = models.CharField(max_length=150, db_index=True)
    description = models.TextField(blank=True, default='')
    leader = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='led_teams'
    )
    join_policy = models.CharField(
        max_length=20, choices=JoinPolicy.choices, default=JoinPolicy.REQUEST, db_index=True
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.FORMING, db_index=True
    )
    accent = models.CharField(max_length=20, default='#2563eb')
    tags = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['competition', 'status']),
            models.Index(fields=['join_policy', 'status']),
        ]

    def __str__(self):
        return f'{self.name} ({self.competition.title})'


class TeamRole(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='roles')
    title = models.CharField(max_length=150)
    required_skills = models.ManyToManyField(Skill, blank=True, related_name='team_roles')
    filled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='filled_roles',
    )

    class Meta:
        ordering = ['id']

    @property
    def is_open(self) -> bool:
        return self.filled_by_id is None

    def __str__(self):
        state = 'Open' if self.is_open else f'Filled by {self.filled_by_id}'
        return f'{self.team.name}: {self.title} ({state})'


class TeamMember(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='team_memberships'
    )
    role = models.CharField(max_length=120, default='Member')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('team', 'user')
        ordering = ['joined_at']

    def __str__(self):
        return f'{self.user.full_name} in {self.team.name} ({self.role})'


class TeamRequest(models.Model):
    class RequestType(models.TextChoices):
        JOIN_REQUEST = 'join_request', 'Join Request'
        INVITE = 'invite', 'Invite'

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
        CANCELLED = 'cancelled', 'Cancelled'

    request_type = models.CharField(
        max_length=20, choices=RequestType.choices, db_index=True
    )
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='requests')
    from_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_team_requests'
    )
    to_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='received_team_requests',
    )
    role = models.ForeignKey(
        TeamRole, on_delete=models.SET_NULL, null=True, blank=True, related_name='requests'
    )
    role_title = models.CharField(max_length=150, blank=True, default='')
    message = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['team', 'status']),
            models.Index(fields=['to_user', 'status']),
        ]

    def __str__(self):
        return f'{self.request_type} ({self.status}) -> {self.team.name}'
