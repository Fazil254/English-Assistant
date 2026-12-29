from unittest import TestCase
from unittest.mock import Mock, patch
from types import SimpleNamespace
from django.utils import timezone

from django.test import SimpleTestCase, override_settings
from django.core.cache import cache
from django.core.exceptions import ImproperlyConfigured
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle
from rest_framework.test import APIClient

from config.settings import validate_production_configuration
from core.services import ai_service, grammar_service, prompt_service, spell_service, translation_service
from core.utils.responses import ServiceUnavailableError


class FakeResponse:
    def __init__(self, payload=None, status_code=200):
        self.payload = payload or {}
        self.status_code = status_code

    def json(self):
        return self.payload


class TranslationServiceTests(TestCase):
    def test_only_verified_translation_directions_are_enabled(self):
        self.assertIn("ar", translation_service.SUPPORTED_LANGUAGES)
        with self.assertRaisesRegex(ValueError, "direction is not currently available"):
            translation_service.translate("Hello", "hi", "ta")

    @override_settings(MYMEMORY_USE_SYSTEM_PROXY=False)
    @patch("core.services.translation_service.requests.Session")
    def test_mymemory_uses_project_scoped_direct_connection_by_default(self, session_class):
        session = Mock()
        session.get.return_value = FakeResponse({"responseStatus": 200, "responseData": {"translatedText": "Hola"}})
        session_class.return_value = session
        self.assertEqual(translation_service._mymemory_get({"q": "Hello"}).json()["responseData"]["translatedText"], "Hola")
        self.assertFalse(session.trust_env)
        self.assertEqual(session.get.call_args.kwargs["timeout"], translation_service.TIMEOUT_SECONDS)
        session.close.assert_called_once_with()

    @override_settings(MYMEMORY_USE_SYSTEM_PROXY=True)
    @patch("core.services.translation_service.requests.get")
    def test_mymemory_can_explicitly_use_system_proxy(self, get):
        get.return_value = FakeResponse({"responseStatus": 200, "responseData": {"translatedText": "Hola"}})
        translation_service._mymemory_get({"q": "Hello"})
        get.assert_called_once()

    @override_settings(MYMEMORY_EMAIL="")
    @patch("core.services.translation_service._mymemory_get")
    def test_mymemory_success(self, get):
        get.return_value = FakeResponse(
            {"responseStatus": 200, "responseData": {"translatedText": "Namaskaram"}}
        )
        self.assertEqual(translation_service._translate_mymemory("Hello", "en", "ml"), "Namaskaram")
        get.assert_called_once()

    @patch("core.services.translation_service._mymemory_get")
    def test_mymemory_uses_best_nonempty_match_when_primary_translation_is_empty(self, get):
        get.return_value = FakeResponse({
            "responseStatus": 200,
            "responseData": {"translatedText": ""},
            "matches": [
                {"translation": "", "match": 1},
                {"translation": "Good morning", "match": 0.99},
                {"translation": "Morning", "match": 0.85},
            ],
        })
        self.assertEqual(translation_service._translate_mymemory("வணக்கம்", "ta", "en"), "Good morning")

    @patch("core.services.translation_service._mymemory_get", side_effect=[
        FakeResponse({"responseStatus": 200, "responseData": {"translatedText": "first"}}),
        FakeResponse({"responseStatus": 200, "responseData": {"translatedText": "second"}}),
    ])
    def test_mymemory_splits_long_text_at_unicode_safe_whitespace(self, get):
        result = translation_service._translate_mymemory("Hello " * 100, "en", "ml")
        self.assertEqual(result, "first second ")
        self.assertEqual(get.call_count, 2)
        self.assertTrue(all(len(call.args[0]["q"].encode("utf-8")) <= 500 for call in get.call_args_list))

    def test_mymemory_rejects_a_single_word_over_provider_byte_limit(self):
        with self.assertRaisesRegex(ValueError, "single word is too long"):
            translation_service._translate_mymemory("x" * 501, "en", "ml")

    @patch("core.services.translation_service._mymemory_get", side_effect=__import__("requests").exceptions.Timeout)
    def test_mymemory_timeout(self, get):
        with self.assertRaisesRegex(ServiceUnavailableError, "timed out"):
            translation_service._translate_mymemory("Hello", "en", "ml")

    @patch("core.services.translation_service._mymemory_get", side_effect=__import__("requests").exceptions.ConnectionError)
    def test_mymemory_unreachable(self, get):
        with self.assertRaisesRegex(ServiceUnavailableError, "Could not reach"):
            translation_service._translate_mymemory("Hello", "en", "ml")

    @patch("core.services.translation_service._mymemory_get")
    def test_mymemory_quota_or_provider_error(self, get):
        get.return_value = FakeResponse({"responseStatus": 429})
        with self.assertRaisesRegex(ServiceUnavailableError, "quota"):
            translation_service._translate_mymemory("Hello", "en", "ml")


class LanguageToolServiceTests(TestCase):
    @patch("core.services.grammar_service.requests.post")
    def test_grammar_applies_first_suggestion(self, post):
        post.return_value = FakeResponse({"matches": [{
            "offset": 4, "length": 2, "replacements": [{"value": "goes"}],
            "message": "Use present tense.",
            "rule": {"issueType": "grammar", "category": {"id": "GRAMMAR"}},
        }]})
        result = grammar_service.check_grammar("She go")
        self.assertEqual(result["corrected"], "She goes")
        self.assertEqual(len(result["errors"]), 1)

    @patch("core.services.spell_service.requests.post")
    def test_spelling_applies_suggestion(self, post):
        post.return_value = FakeResponse({"matches": [{
            "offset": 5, "length": 8, "replacements": [{"value": "sentence"}],
            "rule": {"issueType": "misspelling", "category": {"id": "TYPOS"}},
        }]})
        result = spell_service.check_spelling("This sentense.", set())
        self.assertEqual(result["corrected"], "This sentence.")
        self.assertEqual(result["errors"][0]["word"], "sentense")

    @patch("core.services.spell_service.requests.post")
    def test_spelling_prefers_closest_provider_suggestion(self, post):
        post.return_value = FakeResponse({"matches": [{
            "offset": 7, "length": 5,
            "replacements": [{"value": "apply"}, {"value": "Apple"},
                             {"value": "apple"}, {"value": "apples"}],
            "rule": {"issueType": "misspelling", "category": {"id": "TYPOS"}},
        }]})
        result = spell_service.check_spelling("I like appls.", set())
        self.assertEqual(result["corrected"], "I like apples.")
        self.assertEqual(result["errors"][0]["suggestions"][0], "apples")

    @patch("core.services.grammar_service.requests.post")
    def test_malformed_languagetool_positions_are_rejected(self, post):
        post.return_value = FakeResponse({"matches": [{
            "offset": 100, "length": 3, "replacements": [{"value": "word"}],
            "rule": {"issueType": "grammar"},
        }]})
        with self.assertRaisesRegex(ServiceUnavailableError, "invalid correction positions"):
            grammar_service.check_grammar("Short text.")

    @patch("core.services.grammar_service.requests.post", side_effect=__import__("requests").exceptions.Timeout)
    def test_grammar_timeout_is_unavailable(self, post):
        with self.assertRaisesRegex(ServiceUnavailableError, "timed out"):
            grammar_service.check_grammar("A sentence.")

    @patch("core.services.spell_service.requests.post", side_effect=__import__("requests").exceptions.ConnectionError)
    def test_spelling_connection_failure_is_unavailable(self, post):
        with self.assertRaisesRegex(ServiceUnavailableError, "Could not reach"):
            spell_service.check_spelling("A sentense.", set())


class AIServiceTests(TestCase):
    @override_settings(OLLAMA_URL="http://localhost:11434", AI_MODEL="llama3.1")
    @patch("core.services.ai_service.requests.post")
    def test_ollama_success(self, post):
        post.return_value = FakeResponse({"response": "A generated prompt."})
        self.assertEqual(ai_service.OllamaProvider().generate_text("Create a prompt"), "A generated prompt.")
        self.assertEqual(post.call_args.kwargs["json"]["model"], "llama3.1")

    @patch("core.services.ai_service.requests.post", side_effect=__import__("requests").exceptions.Timeout)
    def test_ollama_timeout(self, post):
        with self.assertRaisesRegex(ServiceUnavailableError, "too long"):
            ai_service.OllamaProvider().generate_text("Prompt")

    @patch("core.services.ai_service.requests.post")
    def test_ollama_requests_json_output_when_requested(self, post):
        post.return_value = FakeResponse({"response": '{"ok":true}'})
        ai_service.OllamaProvider().generate_text("Return JSON", response_format={"type": "object"})
        self.assertEqual(post.call_args.kwargs["json"]["format"], {"type": "object"})

    @patch("core.services.ai_service.requests.post")
    def test_ollama_rejects_malformed_provider_json(self, post):
        class InvalidJSONResponse(FakeResponse):
            def json(self):
                raise ValueError("invalid JSON")

        post.return_value = InvalidJSONResponse()
        with self.assertRaisesRegex(ServiceUnavailableError, "unexpected response"):
            ai_service.OllamaProvider().generate_text("Prompt")

    @override_settings(GROQ_API_KEY="test-only-placeholder", AI_MODEL="test-model")
    @patch("core.services.ai_service.requests.post")
    def test_groq_success(self, post):
        post.return_value = FakeResponse({"choices": [{"message": {"content": "Generated."}}]})
        self.assertEqual(ai_service.GroqProvider().generate_text("Prompt"), "Generated.")

    @override_settings(GROQ_API_KEY="test-only-placeholder")
    @patch("core.services.ai_service.requests.post")
    def test_groq_rate_limit(self, post):
        post.return_value = FakeResponse({}, status_code=429)
        with self.assertRaisesRegex(ServiceUnavailableError, "rate-limited"):
            ai_service.GroqProvider().generate_text("Prompt")

    @override_settings(GROQ_API_KEY="")
    def test_groq_missing_key_is_unavailable(self):
        with self.assertRaisesRegex(ServiceUnavailableError, "not configured"):
            ai_service.GroqProvider().generate_text("Prompt")


class APIInputValidationTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()

    def test_oversized_translation_is_rejected(self):
        response = self.client.post(
            "/api/translate/",
            {"text": "x" * 5001, "source_language": "en", "target_language": "ml"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_empty_prompt_is_rejected(self):
        response = self.client.post("/api/prompt/generate/", {"idea": " "}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_oversized_optional_prompt_field_is_rejected(self):
        response = self.client.post(
            "/api/prompt/generate/",
            {"idea": "Write a greeting", "requirements": "x" * 5001},
            format="json",
        )
        self.assertEqual(response.status_code, 400)


class PromptImprovementParsingTests(SimpleTestCase):
    @patch("core.services.prompt_service.ai_service.generate_text")
    def test_improvement_parses_structured_json(self, generate_text):
        generate_text.return_value = '{"improved_prompt":"Write a polite email.","changes":["Kept the requested tone."]}'
        result = prompt_service.improve_prompt("Write an email.")
        self.assertEqual(result["improved"], "Write a polite email.")
        self.assertEqual(result["changes"], "- Kept the requested tone.")
        self.assertEqual(generate_text.call_args.kwargs["response_format"], prompt_service.IMPROVE_RESPONSE_SCHEMA)

    @patch("core.services.prompt_service.ai_service.generate_text")
    def test_improvement_parses_markdown_headings_after_unrelated_heading(self, generate_text):
        generate_text.return_value = (
            "**CHANGES:**\nAn early summary.\n\n"
            "**Improved Prompt:**\nWrite a polite email under 100 words.\n\n"
            "**CHANGES:**\n- Preserved the word limit.\n- Kept the purpose."
        )
        result = prompt_service.improve_prompt("Write an email under 100 words.")
        self.assertEqual(result["improved"], "Write a polite email under 100 words.")
        self.assertEqual(result["changes"], "- Preserved the word limit.\n- Kept the purpose.")

    @patch("core.services.prompt_service.ai_service.generate_text", return_value='{"changes":["extra"]}')
    def test_incomplete_improvement_is_not_fabricated(self, generate_text):
        with self.assertRaisesRegex(ServiceUnavailableError, "incomplete prompt improvement"):
            prompt_service.improve_prompt("Keep this objective.")

    @patch(
        "core.services.prompt_service.ai_service.generate_text",
        return_value='{"improved_prompt":"Track books (e.g.,","changes":[]}',
    )
    def test_unbalanced_improvement_text_is_rejected_as_incomplete(self, generate_text):
        with self.assertRaisesRegex(ServiceUnavailableError, "incomplete prompt improvement"):
            prompt_service.improve_prompt("Track books.")


class HealthSecurityAndThrottlingTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.addCleanup(cache.clear)

    def test_health_check_returns_only_liveness_status(self):
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_production_rejects_missing_secret(self):
        with self.assertRaisesRegex(ImproperlyConfigured, "SECRET_KEY"):
            validate_production_configuration(
                secret_key="", allowed_hosts=["api.example.com"],
                cors_origins=["https://app.example.com"], allow_unauthenticated_api=True,
            )

    def test_anonymous_requests_are_throttled(self):
        from translator.views import translate_view
        data = {"text": "same-language check", "source_language": "en", "target_language": "en"}
        with patch.object(translate_view.cls, "throttle_classes", [AnonRateThrottle]), \
                patch.object(AnonRateThrottle, "THROTTLE_RATES", {"anon": "1/minute"}):
            first = self.client.post("/api/translate/", data, format="json")
            second = self.client.post("/api/translate/", data, format="json")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)

    def test_ai_scope_has_its_own_quota(self):
        from prompt_generator.views import generate_prompt_view
        with patch.object(generate_prompt_view.cls, "throttle_classes", [ScopedRateThrottle]), \
                patch.object(ScopedRateThrottle, "THROTTLE_RATES", {"ai": "1/minute"}), \
                patch("prompt_generator.views.prompt_service.generate_prompt", return_value="A prompt."):
            first = self.client.post("/api/prompt/generate/", {"idea": "A greeting"}, format="json")
            second = self.client.post("/api/prompt/generate/", {"idea": "A greeting"}, format="json")
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)


class APIUnavailableResponseTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()

    @patch("translator.views.translation_service.translate", side_effect=ServiceUnavailableError("Translation provider unavailable."))
    def test_translation_unavailable_is_http_503(self, translate):
        response = self.client.post(
            "/api/translate/",
            {"text": "Hello", "source_language": "en", "target_language": "ml"},
            format="json",
        )
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "Translation provider unavailable.")

    @patch("grammar.views.grammar_service.check_grammar", side_effect=ServiceUnavailableError("Grammar provider unavailable."))
    def test_grammar_unavailable_is_http_503(self, check_grammar):
        response = self.client.post("/api/grammar/check/", {"text": "A sentence."}, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "Grammar provider unavailable.")

    @patch("spellchecker.views.IgnoredWord.objects.values_list", return_value=[])
    @patch("spellchecker.views.spell_service.check_spelling", side_effect=ServiceUnavailableError("Spelling provider unavailable."))
    def test_spelling_unavailable_is_http_503(self, check_spelling, words):
        response = self.client.post("/api/spell/check/", {"text": "A sentence."}, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "Spelling provider unavailable.")

    @patch("prompt_generator.views.prompt_service.generate_prompt", side_effect=ServiceUnavailableError("AI provider unavailable."))
    def test_prompt_unavailable_is_http_503(self, generate_prompt):
        response = self.client.post("/api/prompt/generate/", {"idea": "A greeting"}, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "AI provider unavailable.")

    @patch("prompt_generator.views.prompt_service.improve_prompt", side_effect=ServiceUnavailableError("AI provider unavailable."))
    def test_prompt_improvement_unavailable_is_http_503(self, improve_prompt):
        response = self.client.post(
            "/api/prompt/improve/", {"prompt": "Keep the requested objective."}, format="json"
        )
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data["error"], "AI provider unavailable.")


class IgnoredWordFlowTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()

    @patch("spellchecker.views.spell_service.check_spelling", return_value={"original": "Acme", "corrected": "Acme", "errors": []})
    @patch("spellchecker.views.IgnoredWord.objects.values_list", return_value=["Acme"])
    def test_spell_check_receives_isolated_ignored_word(self, words, check_spelling):
        response = self.client.post("/api/spell/check/", {"text": "Acme"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(check_spelling.call_args.args[1], {"Acme"})

    @patch("spellchecker.views.IgnoredWord.objects.get_or_create")
    def test_ignore_endpoint_serializes_isolated_word(self, get_or_create):
        get_or_create.return_value = (
            SimpleNamespace(id=9123, word="Acme", created_at=timezone.now()),
            True,
        )
        response = self.client.post("/api/spell/ignore/", {"word": "Acme"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["created"])
        self.assertEqual(response.data["word"]["word"], "Acme")
