from rest_framework import serializers

from apps.accounts.models import User
from apps.reputation.models import Rating, ReputationScore
from apps.teams.models import Team


class RatingSerializer(serializers.ModelSerializer):
    rater_name = serializers.CharField(source='rater.full_name', read_only=True)
    ratee_name = serializers.CharField(source='ratee.full_name', read_only=True)
    team_name = serializers.CharField(source='team.name', read_only=True)
    average_trait = serializers.SerializerMethodField()

    class Meta:
        model = Rating
        fields = [
            'id',
            'rater',
            'rater_name',
            'ratee',
            'ratee_name',
            'team',
            'team_name',
            'communication',
            'technical_skill',
            'teamwork',
            'leadership',
            'punctuality',
            'average_trait',
            'comment',
            'created_at',
        ]
        read_only_fields = ['id', 'rater', 'created_at']

    def get_average_trait(self, obj) -> float:
        return round(
            (
                obj.communication
                + obj.technical_skill
                + obj.teamwork
                + obj.leadership
                + obj.punctuality
            )
            / 5.0,
            2,
        )


class RatingCreateSerializer(serializers.Serializer):
    ratee = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())
    team = serializers.PrimaryKeyRelatedField(queryset=Team.objects.all())
    communication = serializers.IntegerField(min_value=1, max_value=5)
    technical_skill = serializers.IntegerField(min_value=1, max_value=5)
    teamwork = serializers.IntegerField(min_value=1, max_value=5)
    leadership = serializers.IntegerField(min_value=1, max_value=5)
    punctuality = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(required=False, allow_blank=True, default='')


class ReputationScoreSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    full_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = ReputationScore
        fields = [
            'user_id',
            'full_name',
            'avg_communication',
            'avg_technical_skill',
            'avg_teamwork',
            'avg_leadership',
            'avg_punctuality',
            'delivery_reliability',
            'overall_score',
            'ratings_count',
            'updated_at',
        ]
