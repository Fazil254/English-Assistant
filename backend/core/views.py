from django.http import JsonResponse
from django.views.decorators.http import require_GET


@require_GET
def health_check(request):
    """Minimal liveness check; intentionally does not reveal settings or dependencies."""
    return JsonResponse({"status": "ok"})
