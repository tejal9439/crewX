from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.core.utils import proficiency_to_label
from .models import Skill, User, UserSkill


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ('id', 'name', 'category')


class UserSkillSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source='skill.id', read_only=True)
    user_skill_id = serializers.IntegerField(source='id', read_only=True)
    name = serializers.CharField(source='skill.name', read_only=True)
    category = serializers.CharField(source='skill.category', read_only=True)
    proficiency_label = serializers.SerializerMethodField()

    class Meta:
        model = UserSkill
        fields = ('id', 'user_skill_id', 'name', 'category', 'proficiency', 'proficiency_label', 'years')

    def get_proficiency_label(self, obj):
        return proficiency_to_label(obj.proficiency)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Keep numeric proficiency and provide frontend-friendly label
        data['proficiencyNumeric'] = data['proficiency']
        data['proficiency'] = data['proficiency_label']
        return data


class UserPublicSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='full_name', read_only=True)
    role = serializers.CharField(source='role_title', read_only=True)
    preferredRole = serializers.CharField(source='preferred_role', read_only=True)
    experienceYears = serializers.IntegerField(source='experience_years', read_only=True)
    availability = serializers.SerializerMethodField()
    skills = UserSkillSerializer(source='user_skills', many=True, read_only=True)
    reliabilityScore = serializers.SerializerMethodField()
    hackathonsJoined = serializers.SerializerMethodField()
    winsCount = serializers.SerializerMethodField()
    traits = serializers.SerializerMethodField()
    github = serializers.SerializerMethodField()
    linkedin = serializers.CharField(source='linkedin_url', read_only=True)
    avatarSeed = serializers.SerializerMethodField()
    avatarSkin = serializers.SerializerMethodField()
    avatarHair = serializers.SerializerMethodField()
    accentColor = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            'id',
            'email',
            'name',
            'full_name',
            'handle',
            'gender',
            'role',
            'role_title',
            'preferredRole',
            'university',
            'university_id',
            'location',
            'bio',
            'github_username',
            'github',
            'linkedin',
            'experience_level',
            'experienceYears',
            'is_available',
            'availability',
            'skills',
            'reliabilityScore',
            'hackathonsJoined',
            'winsCount',
            'traits',
            'avatar_style',
            'avatarSeed',
            'avatarSkin',
            'avatarHair',
            'accentColor',
            'created_at',
        )

    def get_availability(self, obj):
        return 'Looking for Squad' if obj.is_available else 'In Active Squad'

    def _rep(self, obj):
        return getattr(obj, 'reputation_score', None)

    def get_reliabilityScore(self, obj):
        rep = self._rep(obj)
        return round(rep.delivery_reliability) if rep else 95

    def get_hackathonsJoined(self, obj):
        return obj.team_memberships.values('team__competition_id').distinct().count()

    def get_winsCount(self, obj):
        rep = self._rep(obj)
        if rep and rep.overall_score >= 95:
            return 2
        if rep and rep.overall_score >= 90:
            return 1
        return 0

    def get_traits(self, obj):
        rep = self._rep(obj)
        if not rep:
            return {'technical': 90, 'collaboration': 90, 'delivery': 95, 'communication': 90}
        return {
            'technical': round(rep.avg_technical_skill * 20) if rep.avg_technical_skill else 90,
            'collaboration': round(rep.avg_teamwork * 20) if rep.avg_teamwork else 90,
            'delivery': round(rep.delivery_reliability),
            'communication': round(rep.avg_communication * 20) if rep.avg_communication else 90,
        }

    def get_github(self, obj):
        return f'https://github.com/{obj.github_username}' if obj.github_username else ''

    def get_avatarSeed(self, obj):
        return (obj.avatar_style or {}).get('seed', obj.full_name)

    def get_avatarSkin(self, obj):
        return (obj.avatar_style or {}).get('skin', '#f1c27d')

    def get_avatarHair(self, obj):
        return (obj.avatar_style or {}).get('hair', '#1a1a1a')

    def get_accentColor(self, obj):
        return (obj.avatar_style or {}).get('accent', '#f59e0b')


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='full_name', required=False)
    role = serializers.CharField(source='role_title', required=False)
    preferredRole = serializers.CharField(source='preferred_role', required=False)
    linkedin = serializers.URLField(source='linkedin_url', required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            'full_name',
            'name',
            'role_title',
            'role',
            'preferred_role',
            'preferredRole',
            'university',
            'university_id',
            'location',
            'github_username',
            'linkedin_url',
            'linkedin',
            'avatar_style',
            'gender',
            'bio',
            'experience_level',
            'experience_years',
            'is_available',
        )


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    full_name = serializers.CharField(required=False, allow_blank=True, default='')
    name = serializers.CharField(required=False, allow_blank=True, default='')
    role_title = serializers.CharField(required=False, allow_blank=True, default='Full Stack Engineer')
    role = serializers.CharField(required=False, allow_blank=True, default='')
    university = serializers.CharField(required=False, allow_blank=True, default='')
    university_id = serializers.CharField(required=False, allow_blank=True, default='')
    github_username = serializers.CharField(required=False, allow_blank=True, default='')
    gender = serializers.ChoiceField(
        choices=User.Gender.choices, required=False, allow_blank=True, default=''
    )
    bio = serializers.CharField(required=False, allow_blank=True, default='')
    location = serializers.CharField(required=False, allow_blank=True, default='India')
    experience_level = serializers.ChoiceField(
        choices=User.ExperienceLevel.choices, required=False, allow_blank=True, default=''
    )
    experience_years = serializers.IntegerField(required=False, default=2, min_value=0, max_value=40)
    skills = serializers.ListField(required=False, default=list)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value.lower()

    def validate_skills(self, value):
        if len(value) > 5:
            raise serializers.ValidationError('Maximum 5 skills allowed at registration.')
        for idx, item in enumerate(value):
            if isinstance(item, str):
                if not item.strip():
                    raise serializers.ValidationError(f'Skill at position {idx + 1} cannot be empty.')
            elif isinstance(item, dict):
                name = item.get('name', '')
                if not isinstance(name, str) or not name.strip():
                    raise serializers.ValidationError(f'Skill name at position {idx + 1} is required.')
                if 'years' in item and item['years'] is not None:
                    try:
                        yrs = int(item['years'])
                    except (TypeError, ValueError):
                        raise serializers.ValidationError(
                            f'Skill years for "{name}" must be a whole number.'
                        )
                    if yrs < 0 or yrs > 40:
                        raise serializers.ValidationError(
                            f'Skill years for "{name}" must be between 0 and 40.'
                        )
            else:
                raise serializers.ValidationError(
                    'Each skill must be a skill name string or an object with name and proficiency.'
                )
        return value

    def validate(self, attrs):
        full_name = (attrs.get('full_name') or attrs.get('name') or '').strip()
        if not full_name or len(full_name) < 2:
            raise serializers.ValidationError({'name': 'Full Name must be at least 2 characters.'})

        candidate = User(
            email=attrs.get('email', ''),
            full_name=full_name,
            university=attrs.get('university', ''),
        )
        try:
            validate_password(attrs['password'], candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'password': list(exc.messages)})

        return attrs


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(
            request=self.context.get('request'),
            username=attrs['email'].lower(),
            password=attrs['password'],
        )
        if not user:
            raise serializers.ValidationError({'non_field_errors': 'Invalid email or password.'})
        if not user.is_active:
            raise serializers.ValidationError({'non_field_errors': 'This account is inactive.'})
        attrs['user'] = user
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Current password is incorrect.')
        return value

    def validate_new_password(self, value):
        validate_password(value, self.context['request'].user)
        return value


class UserSkillCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    proficiency = serializers.CharField(required=False, default='3')
    category = serializers.CharField(required=False, default='General')
    years = serializers.IntegerField(required=False, default=1, min_value=0, max_value=40)


class AvailabilityUpdateSerializer(serializers.Serializer):
    is_available = serializers.BooleanField()
