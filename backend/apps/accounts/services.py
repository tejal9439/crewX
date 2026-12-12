import json
import urllib.parse
import urllib.request
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework.exceptions import ValidationError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.utils import label_to_proficiency
from .models import Skill, User, UserSkill

MAX_USER_SKILLS = 5


def get_tokens_for_user(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'token': str(refresh.access_token),
    }


def _resolve_experience_level(years: int, explicit: str = '') -> str:
    if explicit in ('beginner', 'intermediate', 'advanced'):
        return explicit
    if years <= 1:
        return User.ExperienceLevel.BEGINNER
    if years <= 3:
        return User.ExperienceLevel.INTERMEDIATE
    return User.ExperienceLevel.ADVANCED


@transaction.atomic
def register_user(validated_data: dict) -> tuple[User, dict]:
    data = dict(validated_data)
    skills_payload = data.pop('skills', [])
    if len(skills_payload) > MAX_USER_SKILLS:
        raise ValidationError({'skills': f'Maximum {MAX_USER_SKILLS} skills allowed at registration.'})

    password = data.pop('password')
    raw_full_name = data.pop('full_name', '')
    raw_name = data.pop('name', '')
    full_name = (raw_full_name or raw_name or '').strip()

    raw_role_title = data.pop('role_title', '')
    raw_role = data.pop('role', '')
    role_title = (raw_role_title or raw_role or 'Full Stack Engineer').strip() or 'Full Stack Engineer'

    exp_years = int(data.pop('experience_years', 2) or 2)
    exp_level = _resolve_experience_level(exp_years, data.pop('experience_level', ''))

    user = User(
        email=data['email'],
        full_name=full_name,
        role_title=role_title,
        university=data.get('university', ''),
        university_id=data.get('university_id', ''),
        github_username=data.get('github_username', ''),
        gender=data.get('gender', ''),
        bio=data.get('bio', ''),
        location=data.get('location', 'India'),
        experience_years=exp_years,
        experience_level=exp_level,
    )
    try:
        validate_password(password, user)
    except DjangoValidationError as exc:
        raise ValidationError({'password': list(exc.messages)})

    user.set_password(password)
    user.save()

    seen = set()
    for item in skills_payload:
        if isinstance(item, str):
            name = item.strip()
            prof = 3
            years = 1
        elif isinstance(item, dict):
            name = str(item.get('name', '')).strip()
            prof = label_to_proficiency(item.get('proficiency', 3))
            years = int(item.get('years', 1) or 1)
        else:
            continue

        if not name or name.lower() in seen:
            continue
        seen.add(name.lower())
        skill = Skill.objects.filter(name__iexact=name).first()
        if skill is None:
            skill = Skill.objects.create(name=name)
        UserSkill.objects.create(user=user, skill=skill, proficiency=prof, years=years)

    from apps.reputation.models import ReputationScore
    ReputationScore.objects.get_or_create(user=user)

    tokens = get_tokens_for_user(user)
    return user, tokens


@transaction.atomic
def add_user_skill(user: User, skill_name: str, proficiency=3, category='General', years=1) -> UserSkill:
    skill_name = skill_name.strip()
    if not skill_name:
        raise ValidationError({'name': 'Skill name is required.'})

    skill, _ = Skill.objects.get_or_create(
        name__iexact=skill_name,
        defaults={'name': skill_name, 'category': category},
    )
    existing = UserSkill.objects.filter(user=user, skill=skill).first()
    if existing:
        existing.proficiency = label_to_proficiency(proficiency)
        existing.years = int(years or 1)
        existing.save(update_fields=['proficiency', 'years'])
        return existing

    if UserSkill.objects.filter(user=user).count() >= MAX_USER_SKILLS:
        raise ValidationError({'skills': f'Maximum {MAX_USER_SKILLS} skills allowed per developer profile.'})

    return UserSkill.objects.create(
        user=user,
        skill=skill,
        proficiency=label_to_proficiency(proficiency),
        years=int(years or 1),
    )


def remove_user_skill(user: User, skill_id: int) -> None:
    deleted, _ = UserSkill.objects.filter(user=user, skill_id=skill_id).delete()
    if not deleted:
        deleted, _ = UserSkill.objects.filter(user=user, id=skill_id).delete()
    if not deleted:
        raise ValidationError({'skill': 'Skill not found on user profile.'})


def github_oauth_exchange(code: str, mock_email: str = '', mock_name: str = '') -> tuple[User, dict]:
    """
    Exchange a GitHub OAuth code for a User and JWT tokens.
    Uses dev/mock mode when client keys are unconfigured or GITHUB_OAUTH_DEV_MODE=True.
    """
    if settings.GITHUB_OAUTH_DEV_MODE or not (settings.GITHUB_CLIENT_ID and settings.GITHUB_CLIENT_SECRET):
        email = mock_email or 'tejal@crewx.app'
        name = mock_name or 'Tejal Sharma'
        user = User.objects.filter(email=email).first()
        if not user:
            user, _ = register_user({
                'email': email,
                'password': 'GitHubDevLogin!2026',
                'full_name': name,
                'github_username': email.split('@')[0],
                'university': 'Bangalore University',
                'skills': [{'name': 'React', 'proficiency': 5}, {'name': 'Django', 'proficiency': 4}],
            })
        return user, get_tokens_for_user(user)

    token_req = urllib.request.Request(
        'https://github.com/login/oauth/access_token',
        data=urllib.parse.urlencode({
            'client_id': settings.GITHUB_CLIENT_ID,
            'client_secret': settings.GITHUB_CLIENT_SECRET,
            'code': code,
        }).encode('utf-8'),
        headers={'Accept': 'application/json'},
        method='POST',
    )
    with urllib.request.urlopen(token_req, timeout=10) as resp:
        token_data = json.loads(resp.read().decode('utf-8'))

    gh_token = token_data.get('access_token')
    if not gh_token:
        raise ValidationError({'code': 'GitHub OAuth code exchange failed.'})

    user_req = urllib.request.Request(
        'https://api.github.com/user',
        headers={'Authorization': f'Bearer {gh_token}', 'Accept': 'application/json'},
    )
    with urllib.request.urlopen(user_req, timeout=10) as resp:
        gh_user = json.loads(resp.read().decode('utf-8'))

    email = gh_user.get('email') or f"{gh_user['login']}@users.noreply.github.com"
    user = User.objects.filter(email=email).first()
    if not user:
        user, _ = register_user({
            'email': email,
            'password': f"GH_{gh_user['id']}_Auth!2026",
            'full_name': gh_user.get('name') or gh_user['login'],
            'github_username': gh_user['login'],
            'bio': gh_user.get('bio') or '',
            'skills': [],
        })
    return user, get_tokens_for_user(user)
