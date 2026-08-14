"""
Prompt generation / improvement service.
Builds a structured meta-prompt and delegates to the AI service.
"""
from core.services import ai_service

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
it more specific and structured, without changing the user's original objective. Identify
missing information and fill it in with clearly reasonable assumptions.

Original prompt:
{original_prompt}

Respond in this exact format:
IMPROVED:
<the improved prompt>

CHANGES:
<a short bullet list of what was improved and why>"""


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
    raw = ai_service.generate_text(prompt)

    improved, changes = raw, ""
    if "IMPROVED:" in raw and "CHANGES:" in raw:
        try:
            improved_part = raw.split("IMPROVED:", 1)[1]
            improved, changes = improved_part.split("CHANGES:", 1)
        except ValueError:
            pass

    return {
        "original": original_prompt,
        "improved": improved.strip(),
        "changes": changes.strip(),
    }
