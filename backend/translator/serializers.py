from rest_framework import serializers


class TranslateRequestSerializer(serializers.Serializer):
    source_language = serializers.CharField()
    target_language = serializers.CharField()
    text = serializers.CharField(max_length=5000)
