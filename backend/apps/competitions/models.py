from datetime import timedelta
from django.db import models
from django.utils import timezone


class Competition(models.Model):
    class Mode(models.TextChoices):
        ONLINE = 'online', 'Online'
        OFFLINE = 'offline', 'Offline'
        HYBRID = 'hybrid', 'Hybrid'

    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=200, db_index=True)
    organizer = models.CharField(max_length=200)
    category = models.CharField(max_length=150, db_index=True)
    description = models.TextField()
    mode = models.CharField(max_length=20, choices=Mode.choices, default=Mode.HYBRID)
    location = models.CharField(max_length=180, default='Nationwide')
    team_size_min = models.PositiveSmallIntegerField(default=2, db_index=True)
    team_size_max = models.PositiveSmallIntegerField(default=4, db_index=True)
    registration_deadline = models.DateField(db_index=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    prize = models.CharField(max_length=180, blank=True, default='')
    website_url = models.URLField(blank=True, default='')
    tags = models.JSONField(default=list, blank=True)
    accent = models.CharField(max_length=20, default='#2563eb')
    featured = models.BooleanField(default=False)
    quota_rules = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['registration_deadline', 'title']
        indexes = [
            models.Index(fields=['category', 'registration_deadline']),
            models.Index(fields=['team_size_min', 'team_size_max']),
        ]

    @property
    def status(self) -> str:
        today = timezone.localdate()
        if self.registration_deadline < today:
            return 'Closed'
        if self.registration_deadline <= today + timedelta(days=7):
            return 'Closing Soon'
        return 'Open'

    @property
    def quota_female_required(self) -> bool:
        return int((self.quota_rules or {}).get('min_female', 0)) > 0

    @property
    def quota_rule_text(self) -> str:
        rules = self.quota_rules or {}
        if rules.get('label'):
            return rules['label']
        parts = []
        if rules.get('team_size'):
            parts.append(f"{rules['team_size']} Members Mandatory")
        if rules.get('min_female'):
            parts.append(f"Minimum {rules['min_female']} Female Member Mandatory")
        return ' • '.join(parts) if parts else f'{self.team_size_min} - {self.team_size_max} Members'

    def __str__(self):
        return self.title
