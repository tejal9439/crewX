from rest_framework import serializers


class SynergyScoreQuerySerializer(serializers.Serializer):
    team = serializers.IntegerField()
    user = serializers.IntegerField()
