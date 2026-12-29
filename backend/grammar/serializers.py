from rest_framework import serializers


class GrammarCheckRequestSerializer(serializers.Serializer):
    text = serializers.CharField(max_length=5000)
