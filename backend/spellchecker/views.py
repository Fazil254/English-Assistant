from rest_framework.decorators import api_view
from rest_framework.response import Response

from core.services import spell_service
from core.utils.validators import validate_text
from core.utils.responses import ServiceUnavailableError
from .models import IgnoredWord
from .serializers import (
    SpellCheckRequestSerializer,
    IgnoredWordSerializer,
    IgnoreWordRequestSerializer,
)


@api_view(["POST"])
def spell_check_view(request):
    serializer = SpellCheckRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    text = validate_text(serializer.validated_data["text"])

    whitelist = set(IgnoredWord.objects.values_list("word", flat=True))

    try:
        result = spell_service.check_spelling(text, whitelist)
    except ServiceUnavailableError as exc:
        return Response({"success": False, "error": str(exc)}, status=503)

    return Response({"success": True, **result})


spell_check_view.cls.throttle_scope = "language"


@api_view(["GET"])
def ignored_words_view(request):
    words = IgnoredWord.objects.all()
    return Response({"success": True, "words": IgnoredWordSerializer(words, many=True).data})


@api_view(["POST"])
def ignore_word_view(request):
    """Add a word to the personal whitelist so it is never flagged again,
    in spelling, grammar, or rewrite."""
    serializer = IgnoreWordRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    word = serializer.validated_data["word"].strip()

    if not word:
        return Response({"success": False, "error": "Word cannot be empty."}, status=400)

    obj, created = IgnoredWord.objects.get_or_create(word=word)
    return Response(
        {"success": True, "word": IgnoredWordSerializer(obj).data, "created": created}
    )


ignore_word_view.cls.throttle_scope = "ignored_write"


@api_view(["DELETE"])
def remove_ignored_word_view(request, word_id):
    try:
        obj = IgnoredWord.objects.get(id=word_id)
    except IgnoredWord.DoesNotExist:
        return Response({"success": False, "error": "Word not found."}, status=404)
    obj.delete()
    return Response({"success": True})


remove_ignored_word_view.cls.throttle_scope = "ignored_write"
