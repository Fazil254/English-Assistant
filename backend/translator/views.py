from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.services import translation_service
from core.utils.validators import validate_text, validate_choice
from core.utils.responses import ServiceUnavailableError
from .serializers import TranslateRequestSerializer

SUPPORTED_LANGUAGES = ["en", "ml", "hi", "ta", "ar"]


@api_view(["POST"])
def translate_view(request):
    serializer = TranslateRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    text = validate_text(data["text"])
    source = validate_choice(data["source_language"], SUPPORTED_LANGUAGES, "source_language")
    target = validate_choice(data["target_language"], SUPPORTED_LANGUAGES, "target_language")

    if source == target:
        return Response({"success": True, "translation": text})

    try:
        translation = translation_service.translate(text, source, target)
    except ServiceUnavailableError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)
    except ValueError as exc:
        return Response({"success": False, "error": str(exc)}, status=400)

    return Response({"success": True, "translation": translation})


translate_view.cls.throttle_scope = "translation"
