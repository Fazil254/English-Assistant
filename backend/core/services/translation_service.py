"""
Translation service — supports two interchangeable providers:

  - "mymemory"      Free, no API key, works from any host (including free
                     cloud hosting where you can't self-host LibreTranslate).
                     ~5,000 chars/day per IP, or 50,000/day if you set an
                     email via MYMEMORY_EMAIL. Good enough for personal use.
  - "libretranslate" Self-hosted (e.g. via Docker) — better for local/dev use
                     since it has no daily character cap.

Switch providers with TRANSLATION_PROVIDER in .env. Nothing outside this file
needs to know which engine is actually running.
"""
import requests
from django.conf import settings
from core.utils.responses import ServiceUnavailableError

SUPPORTED_LANGUAGES = {"en", "ml"}
TIMEOUT_SECONDS = 15

_MYMEMORY_URL = "https://api.mymemory.translated.net/get"


def _translate_libretranslate(text, source_language, target_language):
    url = f"{settings.LIBRETRANSLATE_URL.rstrip('/')}/translate"
    payload = {
        "q": text,
        "source": source_language,
        "target": target_language,
        "format": "text",
    }
    if settings.LIBRETRANSLATE_API_KEY:
        payload["api_key"] = settings.LIBRETRANSLATE_API_KEY

    try:
        resp = requests.post(url, json=payload, timeout=TIMEOUT_SECONDS)
    except requests.exceptions.Timeout as exc:
        raise ServiceUnavailableError("Translation request timed out. Please try again.") from exc
    except requests.exceptions.ConnectionError as exc:
        raise ServiceUnavailableError(
            "Could not reach the translation service. Make sure LibreTranslate is running "
            f"at {settings.LIBRETRANSLATE_URL}."
        ) from exc

    if resp.status_code != 200:
        raise ServiceUnavailableError("The translation service returned an error. Please try again.")

    data = resp.json()
    translated = data.get("translatedText")
    if translated is None:
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    return translated


def _translate_mymemory(text, source_language, target_language):
    params = {"q": text, "langpair": f"{source_language}|{target_language}"}
    if getattr(settings, "MYMEMORY_EMAIL", ""):
        params["de"] = settings.MYMEMORY_EMAIL

    try:
        resp = requests.get(_MYMEMORY_URL, params=params, timeout=TIMEOUT_SECONDS)
    except requests.exceptions.Timeout as exc:
        raise ServiceUnavailableError("Translation request timed out. Please try again.") from exc
    except requests.exceptions.ConnectionError as exc:
        raise ServiceUnavailableError("Could not reach the translation service. Please try again.") from exc

    if resp.status_code != 200:
        raise ServiceUnavailableError("The translation service returned an error. Please try again.")

    data = resp.json()
    status = data.get("responseStatus")
    if status not in (200, "200"):
        raise ServiceUnavailableError(
            "The free translation quota may be used up for today. Please try again later."
        )

    translated = data.get("responseData", {}).get("translatedText")
    if not translated:
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    return translated


def translate(text: str, source_language: str, target_language: str) -> str:
    if source_language not in SUPPORTED_LANGUAGES or target_language not in SUPPORTED_LANGUAGES:
        raise ValueError("Unsupported language. Only 'en' and 'ml' are available right now.")

    provider = getattr(settings, "TRANSLATION_PROVIDER", "mymemory")
    if provider == "libretranslate":
        return _translate_libretranslate(text, source_language, target_language)
    return _translate_mymemory(text, source_language, target_language)
