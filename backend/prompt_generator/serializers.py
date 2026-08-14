from rest_framework import serializers


class PromptGenerateRequestSerializer(serializers.Serializer):
    idea = serializers.CharField()
    purpose = serializers.CharField(required=False, allow_blank=True, default="")
    technology = serializers.CharField(required=False, allow_blank=True, default="")
    style = serializers.CharField(required=False, allow_blank=True, default="")
    requirements = serializers.CharField(required=False, allow_blank=True, default="")
    detail_level = serializers.ChoiceField(
        choices=["brief", "detailed"], required=False, default="detailed"
    )


class PromptImproveRequestSerializer(serializers.Serializer):
    prompt = serializers.CharField()
