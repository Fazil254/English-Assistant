"""
Spell checking service — wraps LanguageTool's spelling (TYPOS) category.

Personal-use rule requested by the user: never flag names or brand words.
Two layers make this reliable instead of guesswork:

  1. Capitalization heuristic — a capitalized word appearing mid-sentence
     is almost always a proper noun / brand name, so it's skipped.
  2. A growing personal whitelist (IgnoredWord model) — the very first time
     a real name/brand gets flagged, the user hits "Ignore" once in the UI
     and it is never flagged again, across every tool.
"""
import re
import requests
from difflib import SequenceMatcher
from django.conf import settings
from core.utils.responses import ServiceUnavailableError
from core.services.languagetool_utils import get_valid_matches

TIMEOUT_SECONDS = 15
_WORD_RE = re.compile(r"[A-Za-z']+")


def _edit_distance(left: str, right: str) -> int:
    """Levenshtein distance, used to prefer the closest provider suggestion."""
    left, right = left.casefold(), right.casefold()
    previous = list(range(len(right) + 1))
    for left_index, left_char in enumerate(left, start=1):
        current = [left_index]
        for right_index, right_char in enumerate(right, start=1):
            current.append(min(
                current[-1] + 1,
                previous[right_index] + 1,
                previous[right_index - 1] + (left_char != right_char),
            ))
        previous = current
    return previous[-1]


def _rank_suggestions(word: str, replacements: list) -> list:
    # Keep LanguageTool's order for ties; its first suggestion is not always
    # the closest spelling. For equally close strings, prefer the candidate
    # with the strongest character-sequence overlap, then preserve provider order.
    unique = list(dict.fromkeys(item["value"] for item in replacements if item.get("value")))
    return sorted(
        unique,
        key=lambda candidate: (
            _edit_distance(word, candidate),
            -SequenceMatcher(None, word.casefold(), candidate.casefold(), autojunk=False).ratio(),
        ),
    )


def _is_probably_a_name(word: str, offset: int, text: str) -> bool:
    """Capitalized and not the first word of a sentence -> likely a proper noun."""
    if not word or not word[0].isupper():
        return False

    # Walk left over whitespace to check what precedes this word.
    i = offset - 1
    while i >= 0 and text[i] in " \t\n":
        i -= 1
    if i < 0:
        return False  # start of the whole text -> could just be sentence-initial
    return text[i] not in ".!?\n"


def check_spelling(text: str, whitelist: set, language: str = "en-US") -> dict:
    try:
        resp = requests.post(
            settings.LANGUAGETOOL_URL,
            data={"text": text, "language": language},
            timeout=TIMEOUT_SECONDS,
        )
    except requests.exceptions.Timeout as exc:
        raise ServiceUnavailableError("Spell check timed out. Please try again.") from exc
    except requests.exceptions.ConnectionError as exc:
        raise ServiceUnavailableError(
            "Could not reach the spelling service. Make sure LanguageTool is running "
            f"at {settings.LANGUAGETOOL_URL}."
        ) from exc
    except requests.exceptions.RequestException as exc:
        raise ServiceUnavailableError("Could not complete the spelling service request. Please try again.") from exc

    if resp.status_code != 200:
        raise ServiceUnavailableError("The spelling service returned an error. Please try again.")

    matches = get_valid_matches(resp, text, "spelling")

    typo_matches = [
        m for m in matches
        if m.get("rule", {}).get("issueType") == "misspelling"
        or m.get("rule", {}).get("category", {}).get("id") == "TYPOS"
    ]

    lower_whitelist = {w.lower() for w in whitelist}

    errors = []
    corrected = text
    offset_shift = 0
    for match in sorted(typo_matches, key=lambda m: m["offset"]):
        start = match["offset"]
        end = start + match["length"]
        word = text[start:end]

        if word.lower() in lower_whitelist:
            continue
        if _is_probably_a_name(word, start, text):
            continue

        suggestions = _rank_suggestions(word, match.get("replacements", []))
        if not suggestions:
            continue
        suggestion = suggestions[0]

        errors.append({"word": word, "correction": suggestion, "suggestions": suggestions[:8]})

        adj_start = start + offset_shift
        adj_end = end + offset_shift
        corrected = corrected[:adj_start] + suggestion + corrected[adj_end:]
        offset_shift += len(suggestion) - len(word)

    return {
        "original": text,
        "corrected": corrected,
        "errors": errors,
    }
