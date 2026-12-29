"""Provider-neutral, bounded AI requests for local Ollama and optional Groq."""
import requests
from django.conf import settings

from core.utils.responses import ServiceUnavailableError

TIMEOUT_SECONDS = 60
MAX_OUTPUT_TOKENS = 2048


class BaseAIProvider:
    def generate_text(self, prompt: str, response_format=None) -> str:
        raise NotImplementedError


def _parse_response_text(value) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ServiceUnavailableError("The AI service returned an empty or invalid response.")
    response_text = value.strip()
    if len(response_text) > settings.MAX_AI_OUTPUT_LENGTH:
        raise ServiceUnavailableError("The AI response exceeded the allowed output size.")
    return response_text


def _decode_json_response(response):
    try:
        data = response.json()
    except (ValueError, TypeError) as exc:
        raise ServiceUnavailableError("The AI service returned an unexpected response.") from exc
    if not isinstance(data, dict):
        raise ServiceUnavailableError("The AI service returned an unexpected response.")
    return data


class OllamaProvider(BaseAIProvider):
    def generate_text(self, prompt: str, response_format=None) -> str:
        url = f"{settings.OLLAMA_URL.rstrip('/')}/api/generate"
        payload = {
            "model": settings.AI_MODEL,
            "prompt": prompt,
            "stream": False,
            "options": {"num_predict": MAX_OUTPUT_TOKENS},
        }
        if response_format is not None:
            payload["format"] = response_format
        try:
            resp = requests.post(url, json=payload, timeout=TIMEOUT_SECONDS)
        except requests.exceptions.Timeout as exc:
            raise ServiceUnavailableError("The AI took too long to respond. Please try again.") from exc
        except requests.exceptions.ConnectionError as exc:
            raise ServiceUnavailableError(
                "AI service is currently unavailable. Please start the configured local "
                f"AI service (Ollama at {settings.OLLAMA_URL}, model '{settings.AI_MODEL}')."
            ) from exc
        except requests.exceptions.RequestException as exc:
            raise ServiceUnavailableError("Could not reach the AI service. Please try again.") from exc

        if resp.status_code != 200:
            raise ServiceUnavailableError("The AI service returned an error. Please try again.")
        data = _decode_json_response(resp)
        return _parse_response_text(data.get("response"))


class GroqProvider(BaseAIProvider):
    """Optional hosted inference; callers must keep its credential server-side."""

    def generate_text(self, prompt: str, response_format=None) -> str:
        if not settings.GROQ_API_KEY:
            raise ServiceUnavailableError(
                "AI service is not configured. Set GROQ_API_KEY in the backend environment."
            )

        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY}"}
        payload = {
            "model": settings.AI_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.4,
            "max_tokens": MAX_OUTPUT_TOKENS,
        }
        if response_format is not None:
            payload["response_format"] = {"type": "json_object"}

        try:
            resp = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT_SECONDS)
        except requests.exceptions.Timeout as exc:
            raise ServiceUnavailableError("The AI took too long to respond. Please try again.") from exc
        except requests.exceptions.ConnectionError as exc:
            raise ServiceUnavailableError("Could not reach the AI service. Please try again.") from exc
        except requests.exceptions.RequestException as exc:
            raise ServiceUnavailableError("Could not reach the AI service. Please try again.") from exc

        if resp.status_code == 401:
            raise ServiceUnavailableError("The AI service rejected its configured credential.")
        if resp.status_code == 429:
            raise ServiceUnavailableError("The AI service is rate-limited right now. Please try again shortly.")
        if resp.status_code != 200:
            raise ServiceUnavailableError("The AI service returned an error. Please try again.")

        data = _decode_json_response(resp)
        try:
            choices = data["choices"]
            response_text = choices[0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise ServiceUnavailableError("The AI service returned an unexpected response.") from exc
        return _parse_response_text(response_text)


def get_provider() -> BaseAIProvider:
    if settings.AI_PROVIDER == "ollama":
        return OllamaProvider()
    if settings.AI_PROVIDER == "groq":
        return GroqProvider()
    raise ServiceUnavailableError(f"Unknown AI provider configured: '{settings.AI_PROVIDER}'.")


def generate_text(prompt: str, response_format=None) -> str:
    return get_provider().generate_text(prompt, response_format=response_format)
