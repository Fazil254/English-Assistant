"""
Prompt generation / improvement service.
Builds a structured meta-prompt and delegates to the AI service.
"""
import json

from core.services import ai_service
from core.utils.responses import ServiceUnavailableError

GENERATE_TEMPLATE = """You are an expert prompt engineer. Turn the user's simple idea into a
well-structured AI prompt. Do not invent requirements the user did not ask for unless you
clearly label them as "Assumptions". Use the optional details only if provided.

Idea: {idea}
Purpose: {purpose}
Technology: {technology}
Style: {style}
Requirements: {requirements}
Detail level: {detail_level}

Write the final prompt using these sections where relevant: Role, Objective, Context,
Requirements, Technical Requirements, Design Requirements, Expected Output, Constraints.
Respond with only the generated prompt text, no preamble or explanation."""

IMPROVE_TEMPLATE = """You are an expert prompt engineer. Improve the following prompt by making
it clearer and better structured while preserving the user's objective, requirements, and
constraints. Do not invent facts, dates, recipients, requirements, examples, categories,
data fields, or feature details. If something is missing or ambiguous, keep it unspecified
and preserve the user's wording rather than guessing.

Original prompt:
{original_prompt}

Return one JSON object with exactly these fields:
{{"improved_prompt": "...", "changes": ["...", "..."]}}
Use a string for improved_prompt and an array of concise strings for changes. List only
substantive changes between the original and improved prompt; do not describe response-format
instructions. Use an empty array when there are no substantive changes. Return no markdown
fences or text outside the JSON object."""

IMPROVE_RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "improved_prompt": {"type": "string"},
        "changes": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["improved_prompt", "changes"],
    "additionalProperties": False,
}


def _has_balanced_delimiters(value: str) -> bool:
    """Reject obviously truncated structured prompt text such as an open parenthesis."""
    pairs = {"(": ")", "[": "]", "{": "}"}
    closing = {value: key for key, value in pairs.items()}
    stack = []
    in_double_quote = False
    escaped = False
    for char in value:
        if in_double_quote:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == '"':
                in_double_quote = False
            continue
        if char == '"':
            in_double_quote = True
        elif char in pairs:
            stack.append(char)
        elif char in closing:
            if not stack or stack.pop() != closing[char]:
                return False
    return not stack and not in_double_quote


def _parse_json_improvement(raw: str):
    candidate = raw.strip()
    if candidate.startswith("```"):
        candidate = candidate.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError:
        return None
    if not isinstance(parsed, dict):
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    improved = parsed.get("improved_prompt")
    changes = parsed.get("changes")
    if not isinstance(improved, str) or not improved.strip():
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    if not _has_balanced_delimiters(improved.strip()):
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    if isinstance(changes, str):
        changes_text = changes.strip()
    elif isinstance(changes, list) and all(isinstance(item, str) for item in changes):
        changes_text = "\n".join(f"- {item.strip()}" for item in changes if item.strip())
    else:
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    return improved.strip(), changes_text


def _heading_kind(line: str):
    label = line.strip().strip("*#`_ ").rstrip(":* ").strip().casefold()
    if label in {"improved", "improved prompt"}:
        return "improved"
    if label == "changes":
        return "changes"
    return None


def _parse_heading_improvement(raw: str):
    lines = raw.splitlines()
    headings = [(index, _heading_kind(line)) for index, line in enumerate(lines)]
    headings = [(index, kind) for index, kind in headings if kind]
    improved_start = next((index for index, kind in headings if kind == "improved"), None)
    if improved_start is None:
        return None
    changes_start = next(
        (index for index, kind in headings if kind == "changes" and index > improved_start),
        None,
    )
    if changes_start is None:
        return None
    improved = "\n".join(lines[improved_start + 1:changes_start]).strip()
    changes_end = next((index for index, kind in headings if index > changes_start), len(lines))
    changes = "\n".join(lines[changes_start + 1:changes_end]).strip()
    if not improved or not _has_balanced_delimiters(improved):
        return None
    return improved, changes


def generate_prompt(idea, purpose="", technology="", style="", requirements="", detail_level="detailed"):
    prompt = GENERATE_TEMPLATE.format(
        idea=idea,
        purpose=purpose or "Not specified",
        technology=technology or "Not specified",
        style=style or "Not specified",
        requirements=requirements or "Not specified",
        detail_level=detail_level,
    )
    return ai_service.generate_text(prompt)


def improve_prompt(original_prompt: str) -> dict:
    prompt = IMPROVE_TEMPLATE.format(original_prompt=original_prompt)
    raw = ai_service.generate_text(prompt, response_format=IMPROVE_RESPONSE_SCHEMA)
    if not isinstance(raw, str) or not raw.strip():
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    parsed = _parse_json_improvement(raw)
    if parsed is None:
        parsed = _parse_heading_improvement(raw)
    if parsed is None:
        raise ServiceUnavailableError("The AI returned an incomplete prompt improvement. Please try again.")
    improved, changes = parsed

    return {
        "original": original_prompt,
        "improved": improved.strip(),
        "changes": changes.strip(),
    }
