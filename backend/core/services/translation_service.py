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
import os
import requests
from django.conf import settings
from core.utils.responses import ServiceUnavailableError

SUPPORTED_LANGUAGES = {"en", "ml", "hi", "ta", "ar"}
SUPPORTED_PAIRS = {"en|ml", "ml|en", "en|hi", "hi|en", "en|ta", "ta|en", "en|ar", "ar|en"}
TIMEOUT_SECONDS = 15

_MYMEMORY_URL = "https://api.mymemory.translated.net/get"


def _mymemory_get(params):
    """Use a direct project-scoped session unless this installation opts into its system proxy."""
    if getattr(settings, "MYMEMORY_USE_SYSTEM_PROXY", False):
        return requests.get(_MYMEMORY_URL, params=params, timeout=TIMEOUT_SECONDS)
    session = requests.Session()
    session.trust_env = False
    ca_bundle = os.getenv("REQUESTS_CA_BUNDLE") or os.getenv("CURL_CA_BUNDLE")
    if ca_bundle:
        session.verify = ca_bundle
    try:
        return session.get(_MYMEMORY_URL, params=params, timeout=TIMEOUT_SECONDS)
    finally:
        session.close()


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

    try:
        data = resp.json()
    except (ValueError, TypeError) as exc:
        raise ServiceUnavailableError("The translation service returned an unexpected response.") from exc
    if not isinstance(data, dict):
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    translated = data.get("translatedText")
    if translated is None:
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    return translated


def _split_mymemory_text(text, max_bytes=500):
    """Split on whitespace without breaking Unicode code points or dropping spacing."""
    chunks = []
    remaining = text
    while len(remaining.encode("utf-8")) > max_bytes:
        byte_count = 0
        last_space = 0
        end = 0
        for index, character in enumerate(remaining):
            char_bytes = len(character.encode("utf-8"))
            if byte_count + char_bytes > max_bytes:
                break
            byte_count += char_bytes
            end = index + 1
            if character.isspace():
                last_space = end
        if not last_space:
            raise ValueError("A single word is too long for the configured translation provider.")
        chunks.append(remaining[:last_space])
        remaining = remaining[last_space:]
    if remaining:
        chunks.append(remaining)
    return chunks


def _translate_mymemory_chunk(text, source_language, target_language):
    params = {"q": text, "langpair": f"{source_language}|{target_language}"}
    if getattr(settings, "MYMEMORY_EMAIL", ""):
        params["de"] = settings.MYMEMORY_EMAIL

    try:
        resp = _mymemory_get(params)
    except requests.exceptions.Timeout as exc:
        raise ServiceUnavailableError("Translation request timed out. Please try again.") from exc
    except requests.exceptions.ConnectionError as exc:
        raise ServiceUnavailableError("Could not reach the translation service. Please try again.") from exc

    if resp.status_code != 200:
        raise ServiceUnavailableError("The translation service returned an error. Please try again.")

    try:
        data = resp.json()
    except (ValueError, TypeError) as exc:
        raise ServiceUnavailableError("The translation service returned an unexpected response.") from exc
    if not isinstance(data, dict):
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    status = data.get("responseStatus")
    if status not in (200, "200"):
        raise ServiceUnavailableError(
            "The free translation quota may be used up for today. Please try again later."
        )

    response_data = data.get("responseData", {})
    if not isinstance(response_data, dict):
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    translated = response_data.get("translatedText")
    if not isinstance(translated, str) or not translated.strip():
        # MyMemory can return an empty responseData translation while still
        # including usable provider matches. Use only a non-empty translation
        # supplied by that response, preferring its highest match score.
        matches = data.get("matches", [])
        candidates = []
        if isinstance(matches, list):
            for match in matches:
                if not isinstance(match, dict):
                    continue
                candidate = match.get("translation")
                if not isinstance(candidate, str) or not candidate.strip():
                    continue
                try:
                    score = float(match.get("match", 0))
                except (TypeError, ValueError):
                    score = 0
                candidates.append((score, candidate))
        if candidates:
            translated = max(candidates, key=lambda item: item[0])[1]
    if not translated:
        raise ServiceUnavailableError("The translation service returned an unexpected response.")
    return translated


def _translate_mymemory(text, source_language, target_language):
    translated_chunks = []
    for chunk in _split_mymemory_text(text):
        trailing_space = chunk[len(chunk.rstrip()):]
        query = chunk[:-len(trailing_space)] if trailing_space else chunk
        if query:
            translated_chunks.append(_translate_mymemory_chunk(query, source_language, target_language).rstrip())
        translated_chunks.append(trailing_space)
    return "".join(translated_chunks)


def translate(text: str, source_language: str, target_language: str) -> str:
    if source_language not in SUPPORTED_LANGUAGES or target_language not in SUPPORTED_LANGUAGES:
        raise ValueError("Unsupported language. Use English, Malayalam, Hindi, Tamil or Arabic.")
    if source_language != target_language and f"{source_language}|{target_language}" not in SUPPORTED_PAIRS:
        raise ValueError("This translation direction is not currently available.")

    provider = getattr(settings, "TRANSLATION_PROVIDER", "mymemory")
    if provider == "libretranslate":
        return _translate_libretranslate(text, source_language, target_language)
    return _translate_mymemory(text, source_language, target_language)
