from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.services import prompt_service
from core.utils.validators import validate_text
from core.utils.responses import ServiceUnavailableError
from .serializers import PromptGenerateRequestSerializer, PromptImproveRequestSerializer


@api_view(["POST"])
def generate_prompt_view(request):
    serializer = PromptGenerateRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    idea = validate_text(data["idea"], field_name="idea")

    try:
        prompt_text = prompt_service.generate_prompt(
            idea=idea,
            purpose=data.get("purpose", ""),
            technology=data.get("technology", ""),
            style=data.get("style", ""),
            requirements=data.get("requirements", ""),
            detail_level=data.get("detail_level", "detailed"),
        )
    except ServiceUnavailableError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)

    return Response({"success": True, "prompt": prompt_text})


@api_view(["POST"])
def improve_prompt_view(request):
    serializer = PromptImproveRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    original_prompt = validate_text(serializer.validated_data["prompt"], field_name="prompt")

    try:
        result = prompt_service.improve_prompt(original_prompt)
    except ServiceUnavailableError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)

    return Response({"success": True, **result})


generate_prompt_view.cls.throttle_scope = "ai"
improve_prompt_view.cls.throttle_scope = "ai"
