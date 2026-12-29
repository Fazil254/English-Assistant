# Illustration System

## Scope and visual language

Phase 03 assets share translucent blue/silver acrylic, a white reflective edge, soft downward shadows, asymmetrical flowing curves, restrained lavender, and the existing `--surface-*`, `--accent`, `--glass-border`, and typography tokens. SVG text uses system-font fallbacks. The artwork is vector illustration, not photorealistic 3D. No continuous animation is implemented.

## Components

| Component | File | Props / behavior |
|---|---|---|
| `HeroIllustration` | `frontend/src/components/hero/HeroIllustration.jsx` | `theme` (`light`/`dark`), `layout` (`auto`/`desktop`/`mobile`), `decorative`, `className`; uses four supplied responsive SVG files and async image decoding. |
| `HeroIllustrationShowcase` | `frontend/src/components/hero/HeroIllustrationShowcase.jsx` | Gallery for hero, translator, checker, prompt, organic surfaces and empty states. |
| `TranslatorIllustration` | `frontend/src/components/hero/ToolIllustrations.jsx` | Accessible inline SVG; English, Malayalam, Arabic; Arabic has explicit RTL. |
| `TextCheckerIllustration` | same | Incorrect/correct sentence and restrained mint check. |
| `PromptEngineeringIllustration` | same | Idea-to-structured-prompt panel. |
| `OrganicBackground` | `frontend/src/components/hero/OrganicBackground.jsx` | `variant` (`ribbon`/`curve`), `className`, `decorative`; static layered curves with per-instance IDs. |
| `ProductEmptyState` | `frontend/src/components/hero/ProductEmptyState.jsx` | `kind`, `title`, `description`, optional `action`, `decorative`; six compact kinds. |

## Theme and responsive behavior

The provided hero artwork has separate light/dark and desktop/mobile SVG files. Tool/organic/empty illustrations inherit application tokens; UI Kit dark comparison panels override local token values only. Hero art uses picture sources at 600px and explicit desktop/mobile examples. Tool, organic and empty galleries collapse into fewer columns at narrower widths.

## Accessibility and motion readiness

Hero images have descriptive alt text unless decorative. Inline illustration SVGs expose title/description; empty marks are decorative and adjacent text carries the message. Arabic is marked `lang="ar"` and RTL. Distinct ribbon, source, translation, writing and prompt groups in supplied SVGs are future motion targets. Motion remains intentionally static. React `useId` supplies unique IDs for repeated inline tool, organic and empty-state SVG definitions.

## Known limitations

Local system fonts determine exact Malayalam/Arabic glyph appearance. The standalone SVG artwork uses named IDs inside separate image documents. The showcase has not received browser visual approval in this environment. The illustration gallery is UI Kit only; Phase 04 is required before application-page integration.
