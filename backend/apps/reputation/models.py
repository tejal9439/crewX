from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Rating(models.Model):
    """Peer trait rating for a teammate within a specific team."""

    rater = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='ratings_given',
    )
    ratee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='ratings_received',
    )
    team = models.ForeignKey(
        'teams.Team',
        on_delete=models.CASCADE,
        related_name='ratings',
    )
    communication = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    technical_skill = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    teamwork = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    leadership = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    punctuality = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ('rater', 'ratee', 'team')

    def __str__(self) -> str:
        return f'{self.rater_id} -> {self.ratee_id} (team {self.team_id})'


class ReputationScore(models.Model):
    """Cached aggregate reputation profile per user."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reputation_score',
    )
    avg_communication = models.FloatField(default=4.5)
    avg_technical_skill = models.FloatField(default=4.5)
    avg_teamwork = models.FloatField(default=4.5)
    avg_leadership = models.FloatField(default=4.2)
    avg_punctuality = models.FloatField(default=4.5)
    delivery_reliability = models.FloatField(default=95.0)
    overall_score = models.FloatField(default=88.0)
    ratings_count = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-overall_score']

    def __str__(self) -> str:
        return f'ReputationScore(user={self.user_id}, overall={self.overall_score})'
