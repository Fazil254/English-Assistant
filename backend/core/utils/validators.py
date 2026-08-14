"""
Shared input validation used across every tool endpoint.
Keeps error handling consistent: empty input, oversized input, wrong type.
"""
from django.conf import settings
from rest_framework.exceptions import ValidationError


def validate_text(text, field_name="text", allow_empty=False):
    if text is None or not isinstance(text, str):
        raise ValidationError({field_name: "This field must be a string."})

    stripped = text.strip()

    if not allow_empty and not stripped:
        raise ValidationError({field_name: "Please enter some text before submitting."})

    max_len = getattr(settings, "MAX_TEXT_LENGTH", 5000)
    if len(text) > max_len:
        raise ValidationError(
            {field_name: f"Text is too long. Please keep it under {max_len} characters."}
        )

    return stripped


def validate_choice(value, choices, field_name="value"):
    if value not in choices:
        raise ValidationError(
            {field_name: f"'{value}' is not supported. Choose one of: {', '.join(choices)}."}
        )
    return value
