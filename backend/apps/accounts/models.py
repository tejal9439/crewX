from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Users must provide an email address.')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('full_name', 'CrewX Admin')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class Gender(models.TextChoices):
        FEMALE = 'female', 'Female'
        MALE = 'male', 'Male'
        NON_BINARY = 'non_binary', 'Non-Binary'
        PREFER_NOT_TO_SAY = 'prefer_not_to_say', 'Prefer not to say'

    class ExperienceLevel(models.TextChoices):
        BEGINNER = 'beginner', 'Beginner'
        INTERMEDIATE = 'intermediate', 'Intermediate'
        ADVANCED = 'advanced', 'Advanced'

    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150)
    handle = models.CharField(max_length=60, unique=True, blank=True, null=True)
    role_title = models.CharField(max_length=120, default='Full Stack Engineer', db_index=True)
    preferred_role = models.CharField(max_length=120, blank=True, default='')
    university = models.CharField(max_length=180, blank=True, default='')
    university_id = models.CharField(max_length=80, blank=True, default='')
    location = models.CharField(max_length=120, blank=True, default='India')
    github_username = models.CharField(max_length=100, blank=True, default='')
    linkedin_url = models.URLField(blank=True, default='')
    avatar_style = models.JSONField(default=dict, blank=True)
    gender = models.CharField(
        max_length=24,
        choices=Gender.choices,
        blank=True,
        default='',
        db_index=True,
    )
    bio = models.TextField(blank=True, default='')
    experience_level = models.CharField(
        max_length=20,
        choices=ExperienceLevel.choices,
        default=ExperienceLevel.INTERMEDIATE,
        db_index=True,
    )
    experience_years = models.PositiveSmallIntegerField(default=2)
    is_available = models.BooleanField(default=True, db_index=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_available', 'experience_level']),
            models.Index(fields=['role_title', 'gender']),
        ]

    def save(self, *args, **kwargs):
        if not self.handle and self.email:
            base = '@' + self.email.split('@')[0].lower().replace('.', '_')
            candidate = base[:55]
            idx = 1
            while User.objects.filter(handle=candidate).exclude(pk=self.pk).exists():
                candidate = f'{base[:50]}_{idx}'
                idx += 1
            self.handle = candidate
        if not self.avatar_style:
            self.avatar_style = {
                'seed': self.full_name or self.email,
                'skin': '#f1c27d',
                'hair': '#1a1a1a',
                'accent': '#f59e0b',
            }
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.full_name} ({self.email})'


class Skill(models.Model):
    name = models.CharField(max_length=80, unique=True)
    category = models.CharField(max_length=80, default='General', db_index=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class UserSkill(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='user_skills')
    proficiency = models.PositiveSmallIntegerField(
        default=3,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        db_index=True,
    )
    years = models.PositiveSmallIntegerField(default=1)

    class Meta:
        unique_together = ('user', 'skill')
        ordering = ['-proficiency', 'skill__name']

    def __str__(self):
        return f'{self.user.email} - {self.skill.name} ({self.proficiency}/5)'
