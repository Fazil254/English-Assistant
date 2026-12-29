from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.services import grammar_service
from core.utils.validators import validate_text
from core.utils.responses import ServiceUnavailableError
from .serializers import GrammarCheckRequestSerializer


@api_view(["POST"])
def grammar_check_view(request):
    serializer = GrammarCheckRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    text = validate_text(serializer.validated_data["text"])

    try:
        result = grammar_service.check_grammar(text)
    except ServiceUnavailableError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)

    return Response({"success": True, **result})


grammar_check_view.cls.throttle_scope = "language"
