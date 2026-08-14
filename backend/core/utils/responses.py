"""
Consistent error responses for every API in the project.
Never leaks stack traces or internal exception details to the frontend.
"""
import logging

from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        # Normalise DRF's default error shape into { success, error }
        detail = response.data
        message = "Invalid request."
        if isinstance(detail, dict):
            first_key = next(iter(detail), None)
            if first_key:
                value = detail[first_key]
                message = value[0] if isinstance(value, list) else str(value)
        response.data = {"success": False, "error": message}
        return response

    # Unhandled exception: log it, but never expose it to the client.
    logger.exception("Unhandled server error: %s", exc)
    return Response(
        {"success": False, "error": "Something went wrong on the server. Please try again."},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )


class ServiceUnavailableError(Exception):
    """Raised by a service layer when an external free/local tool cannot be reached."""
    pass
