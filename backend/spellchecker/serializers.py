from rest_framework import serializers
from .models import IgnoredWord


class SpellCheckRequestSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=5000)


class IgnoredWordSerializer(serializers.ModelSerializer):
    class Meta:
        model = IgnoredWord
        fields = ["id", "word", "created_at"]


class IgnoreWordRequestSerializer(serializers.Serializer):
    word = serializers.CharField(max_length=100)
