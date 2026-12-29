"""
Grammar checking service — wraps LanguageTool.
Returns the original text, a corrected version (best-effort, applying the
first suggestion for each match), and a structured list of issues with
plain-English explanations for the "learn, don't just fix" experience.
"""
import requests
from django.conf import settings
from core.utils.responses import ServiceUnavailableError
from core.services.languagetool_utils import get_valid_matches

TIMEOUT_SECONDS = 15


def _apply_corrections(text: str, matches: list) -> str:
    """Apply each match's first replacement, from the end of the string
    backwards so earlier offsets stay valid."""
    corrected = text
    for match in sorted(matches, key=lambda m: m["offset"], reverse=True):
        replacements = match.get("replacements", [])
        if not replacements:
            continue
        start = match["offset"]
        end = start + match["length"]
        corrected = corrected[:start] + replacements[0]["value"] + corrected[end:]
    return corrected


def check_grammar(text: str, language: str = "en-US") -> dict:
    try:
        resp = requests.post(
            settings.LANGUAGETOOL_URL,
            data={"text": text, "language": language},
            timeout=TIMEOUT_SECONDS,
        )
    except requests.exceptions.Timeout as exc:
        raise ServiceUnavailableError("Grammar check timed out. Please try again.") from exc
    except requests.exceptions.ConnectionError as exc:
        raise ServiceUnavailableError(
            "Could not reach the grammar service. Make sure LanguageTool is running "
            f"at {settings.LANGUAGETOOL_URL}."
        ) from exc
    except requests.exceptions.RequestException as exc:
        raise ServiceUnavailableError("Could not complete the grammar service request. Please try again.") from exc

    if resp.status_code != 200:
        raise ServiceUnavailableError("The grammar service returned an error. Please try again.")

    matches = get_valid_matches(resp, text, "grammar")

    # Only genuine grammar/style issues here — spelling (TYPOS) is handled
    # by spell_service so the two tools don't overlap.
    grammar_matches = [m for m in matches if m.get("rule", {}).get("issueType") != "misspelling"
                        and m.get("rule", {}).get("category", {}).get("id") != "TYPOS"]

    errors = []
    for match in grammar_matches:
        start = match["offset"]
        end = start + match["length"]
        original_fragment = text[start:end]
        replacements = match.get("replacements", [])
        correction = replacements[0]["value"] if replacements else original_fragment
        errors.append({
            "original": original_fragment,
            "correction": correction,
            "explanation": match.get("message", "Grammar issue detected."),
        })

    corrected_text = _apply_corrections(text, grammar_matches)

    return {
        "original": text,
        "corrected": corrected_text,
        "errors": errors,
    }
