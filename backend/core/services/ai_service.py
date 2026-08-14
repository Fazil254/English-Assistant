"""
AI service abstraction.

Nothing else in the project should import Ollama/Groq directly — everything
goes through generate_text() below. Two providers are supported out of the box:

  - "ollama"  Local model on your own machine. Best for local dev / privacy.
              Cannot run on free cloud hosting (needs real, persistent compute).
  - "groq"    Free hosted API (groq.com), no credit card required, generous
              free-tier rate limits. This is what makes the Prompt Generator
              work on a free host where Ollama isn't an option.

Switch with AI_PROVIDER in .env. To add another provider later, write a class
implementing generate_text() and add it to get_provider().
"""
import requests
from django.conf import settings
from core.utils.responses import ServiceUnavailableError

TIMEOUT_SECONDS = 60


class BaseAIProvider:
    def generate_text(self, prompt: str) -> str:
        raise NotImplementedError


class OllamaProvider(BaseAIProvider):
    def generate_text(self, prompt: str) -> str:
        url = f"{settings.OLLAMA_URL.rstrip('/')}/api/generate"
        payload = {
            "model": settings.AI_MODEL,
            "prompt": prompt,
            "stream": False,
        }
        try:
            resp = requests.post(url, json=payload, timeout=TIMEOUT_SECONDS)
        except requests.exceptions.Timeout as exc:
            raise ServiceUnavailableError("The AI took too long to respond. Please try again.") from exc
        except requests.exceptions.ConnectionError as exc:
            raise ServiceUnavailableError(
                "AI service is currently unavailable. Please start the configured local "
                f"AI service (Ollama at {settings.OLLAMA_URL}, model '{settings.AI_MODEL}')."
            ) from exc

        if resp.status_code != 200:
            raise ServiceUnavailableError("The AI service returned an error. Please try again.")

        data = resp.json()
        response_text = data.get("response", "").strip()
        if not response_text:
            raise ServiceUnavailableError("The AI service returned an empty response.")
        return response_text


class GroqProvider(BaseAIProvider):
    """Free hosted inference via Groq's OpenAI-compatible chat completions API."""

    def generate_text(self, prompt: str) -> str:
        if not settings.GROQ_API_KEY:
            raise ServiceUnavailableError(
                "AI service is not configured. Set GROQ_API_KEY in your environment "
                "(get a free key at https://console.groq.com/keys)."
            )

        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY}"}
        payload = {
            "model": settings.AI_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.4,
        }

        try:
            resp = requests.post(url, json=payload, headers=headers, timeout=TIMEOUT_SECONDS)
        except requests.exceptions.Timeout as exc:
            raise ServiceUnavailableError("The AI took too long to respond. Please try again.") from exc
        except requests.exceptions.ConnectionError as exc:
            raise ServiceUnavailableError("Could not reach the AI service. Please try again.") from exc

        if resp.status_code == 401:
            raise ServiceUnavailableError("The AI service rejected the API key. Check GROQ_API_KEY.")
        if resp.status_code == 429:
            raise ServiceUnavailableError("The AI service is rate-limited right now. Please try again shortly.")
        if resp.status_code != 200:
            raise ServiceUnavailableError("The AI service returned an error. Please try again.")

        data = resp.json()
        try:
            response_text = data["choices"][0]["message"]["content"].strip()
        except (KeyError, IndexError):
            raise ServiceUnavailableError("The AI service returned an unexpected response.")

        if not response_text:
            raise ServiceUnavailableError("The AI service returned an empty response.")
        return response_text


def get_provider() -> BaseAIProvider:
    if settings.AI_PROVIDER == "ollama":
        return OllamaProvider()
    if settings.AI_PROVIDER == "groq":
        return GroqProvider()
    raise ServiceUnavailableError(f"Unknown AI provider configured: '{settings.AI_PROVIDER}'.")


def generate_text(prompt: str) -> str:
    return get_provider().generate_text(prompt)
