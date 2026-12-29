"""Validation helpers for responses from LanguageTool-compatible endpoints."""
from core.utils.responses import ServiceUnavailableError


def get_valid_matches(response, text: str, service_name: str) -> list:
    try:
        data = response.json()
    except (ValueError, TypeError) as exc:
        raise ServiceUnavailableError(
            f"The {service_name} service returned an unexpected response. Please try again."
        ) from exc

    if not isinstance(data, dict) or not isinstance(data.get("matches", []), list):
        raise ServiceUnavailableError(
            f"The {service_name} service returned an unexpected response. Please try again."
        )

    matches = data.get("matches", [])
    for match in matches:
        if not isinstance(match, dict):
            raise ServiceUnavailableError(
                f"The {service_name} service returned an unexpected response. Please try again."
            )
        offset, length = match.get("offset"), match.get("length")
        if (not isinstance(offset, int) or isinstance(offset, bool) or offset < 0
                or not isinstance(length, int) or isinstance(length, bool) or length < 0
                or offset + length > len(text)):
            raise ServiceUnavailableError(
                f"The {service_name} service returned invalid correction positions. Please try again."
            )
        if not isinstance(match.get("rule", {}), dict):
            raise ServiceUnavailableError(
                f"The {service_name} service returned an unexpected response. Please try again."
            )
        replacements = match.get("replacements", [])
        if not isinstance(replacements, list) or any(
            not isinstance(item, dict) or not isinstance(item.get("value"), str)
            for item in replacements
        ):
            raise ServiceUnavailableError(
                f"The {service_name} service returned an unexpected response. Please try again."
            )
    return matches
