# English Assistant

A locally runnable language productivity application for translation, writing review, and prompt engineering. English Assistant brings these workflows into one React interface with a Django API and configurable local or external providers.

**Project type:** personal local productivity app and engineering portfolio project. The current implementation is not approved for unrestricted public production use.

[GitHub repository](https://github.com/Fazil254/English-Assistant) · Local preview: `http://127.0.0.1:5176/`

## Problem and approach

Writers often switch between separate tools to translate a sentence, check spelling and grammar, and turn an idea into a useful AI prompt. English Assistant puts those tasks in one workspace while keeping provider choice visible and retaining local control of the application.

The standard setup uses a local LanguageTool HTTP service and local Ollama model. MyMemory is used for translation and receives submitted translation text. An optional Groq provider is hosted and receives submitted prompt text.

## Features

- Translation between English and Malayalam, Hindi, Tamil, and Arabic in eight English-centered directions.
- Multilingual text input, Unicode-safe provider requests, Arabic right-to-left handling, and long-input chunking for MyMemory.
- Grammar and spelling review through a configured LanguageTool endpoint.
- Suggestion review and a shared local ignored-word list.
- AI prompt generation and improvement through Ollama; optional Groq configuration.
- Structured, paragraph, and bullet-point prompt result formats, plus prompt comparison and text download.
- Home, Dashboard, Translator, Text Checker, Prompt Engineering, Settings, and an interactive `/ui-kit` route.
- Light, Dark, and System appearances, reduced-motion preference, Liquid Glass controls, and optional interface and typing sounds.
- Local sound previews and two user-selected Pixabay MP3 assets. Raw MP3 files are deliberately excluded from Git tracking.

## Technology and architecture

- **Frontend:** React 18, React Router, Vite 8, Axios, Lucide icons.
- **Backend:** Python 3.14, Django 5.2 LTS, Django REST Framework, SQLite for local development.
- **Language services:** MyMemory, LanguageTool 6.6, Ollama with `qwen2.5:1.5b`.
- **Local runtime:** Node.js 22, Java 17, Windows PowerShell.

```mermaid
flowchart LR
  B[Browser on localhost:5176] --> V[React and Vite]
  V -->|/api proxy| D[Django API on localhost:8002]
  D --> M[MyMemory over HTTPS]
  D --> L[LanguageTool on localhost:8010]
  D --> O[Ollama on localhost:11434]
  D --> DB[(Local SQLite)]
```

The Vite development proxy forwards `/api` requests to Django. LanguageTool and Ollama are configured on loopback. MyMemory is external. The repository’s convenience script `start-local-services.ps1` uses its original default app ports 5173 and 8000; the canonical preview commands below explicitly use ports **5176 and 8002**.

## Requirements

- Windows 10/11 and PowerShell.
- Python 3.14 (the verified environment used 3.14.2).
- Node.js 22 or a compatible current LTS release.
- Java 17 for the standalone LanguageTool server.
- Ollama and enough memory/storage for `qwen2.5:1.5b`.
- Network access for MyMemory. No paid subscription is required by the standard setup.

## Installation

Install Python, Node.js, Java, and Ollama from their official sources. This repository does not include downloaded runtimes or model weights.

From the repository root in PowerShell:

```powershell
Set-Location backend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Set-Location ..\frontend
npm ci
Set-Location ..\backend
Copy-Item .env.example .env
```

Edit `backend/.env` locally if provider or security settings need to change. Never paste the file contents into an issue or commit it. The example config selects MyMemory, LanguageTool on port 8010, and Ollama with `qwen2.5:1.5b` on port 11434. Optional credential variables are empty in the example.

For a **fresh clone with no local database**, create its schema once:

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py migrate
```

For an existing database, back it up before any migration and do not reset it. The tracked-cleanup proposal removes the SQLite database from Git’s index only; the local database and existing backup are preserved in this workspace.

## Local provider setup

Open four PowerShell terminals at the repository root. The paths below match the optional user-level installation layout used for this project. If installed elsewhere, substitute the local paths without changing global PATH or proxy settings.

### LanguageTool — terminal 1

```powershell
$lt = Join-Path $PWD '.local-services\languagetool\LanguageTool-6.6'
$java = Join-Path $PWD '.local-services\java\jdk-17.0.21.1+2-jre\bin\java.exe'
& $java -cp "$lt\languagetool-server.jar;$lt\libs\*" org.languagetool.server.HTTPServer --port 8010
```

### Ollama — terminal 2

```powershell
$env:OLLAMA_HOST = '127.0.0.1:11434'
$env:OLLAMA_MODELS = Join-Path $PWD '.local-services\ollama-models'
& '.local-services\ollama\ollama.exe' serve
```

If the model has not been downloaded, check available storage first and then run in another PowerShell terminal:

```powershell
& '.local-services\ollama\ollama.exe' pull qwen2.5:1.5b
```

### Django — terminal 3

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8002 --noreload
```

### Vite — terminal 4

```powershell
Set-Location frontend
$env:VITE_BACKEND_PROXY_TARGET = 'http://127.0.0.1:8002'
npm run dev -- --host 127.0.0.1 --port 5176 --strictPort
```

Open `http://127.0.0.1:5176/`. The backend health endpoint is `http://127.0.0.1:8002/api/health/`; the frontend-proxied health check is `http://127.0.0.1:5176/api/health/`. Stop foreground services with **Ctrl+C in the terminal that started each service**. Do not use a stop script against a process it did not start.

## Environment configuration

`backend/.env.example` lists the available settings. Important values include:

| Variable | Purpose |
| --- | --- |
| `DJANGO_ENV`, `DEBUG` | Local development mode; public production requires `DEBUG=False`. |
| `SECRET_KEY` | Django signing key. Production fails closed unless explicitly configured with a unique value. |
| `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` | Exact deployment hosts/origins. Development allows localhost Vite origins. |
| `TRANSLATION_PROVIDER` | `mymemory` by default; LibreTranslate can be configured separately. |
| `MYMEMORY_USE_SYSTEM_PROXY` | Defaults false for a provider-scoped direct MyMemory request; does not change Windows proxy settings. |
| `LANGUAGETOOL_URL` | LanguageTool `/v2/check` endpoint; default `http://127.0.0.1:8010/v2/check`. |
| `AI_PROVIDER`, `AI_MODEL`, `OLLAMA_URL` | Default local AI provider, model, and endpoint. |
| `GROQ_API_KEY` | Optional hosted-provider credential. Keep it private and server-side. |
| `MAX_TEXT_LENGTH`, `MAX_AI_OUTPUT_LENGTH` | Request and AI response size limits. |
| `API_*_RATE` | Anonymous IP-scoped request limits. Current throttling is process-local. |

The Settings page’s health indicator checks Django liveness only. It does not claim that MyMemory, LanguageTool, or Ollama is available.

## API overview

All application endpoints are under `/api/`; requests and responses use JSON unless noted.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health/` | Minimal backend liveness response. |
| `POST /api/translate/` | Translate `text` with `source_language` and `target_language`. Only the eight English-centered pairs are enabled. |
| `POST /api/grammar/check/` | Grammar suggestions for `text`. |
| `POST /api/spell/check/` | Spelling suggestions for `text`. |
| `GET /api/spell/ignored/` | Read the local shared ignored-word list. |
| `POST /api/spell/ignore/` | Add one ignored word. |
| `DELETE /api/spell/ignored/{id}/` | Remove an ignored word. |
| `POST /api/prompt/generate/` | Generate a prompt from an idea and optional details. |
| `POST /api/prompt/improve/` | Improve a supplied prompt with structured validation. |

Validation, rate limits, and provider failures return HTTP error responses. The API currently has no user authentication.

## Testing and release checks

From `backend/`:

```powershell
.\.venv\Scripts\python.exe manage.py test
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py check --deploy
.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m pip_audit --local -s osv
```

From `frontend/`:

```powershell
npm audit
npm ls --depth=0
npm run build
```

The current frontend package defines build/dev/preview commands, not a standalone frontend unit-test script. Browser viewport, keyboard, clipboard, audio, and console checks require manual acceptance; authentic screenshot instructions are in [`docs/screenshots/README.md`](docs/screenshots/README.md).

## Privacy and security

- Appearance, motion, and sound preferences are stored in the browser. Translator and prompt drafts may use tab session storage. The ignored-word list is stored in the local backend database and is shared across sessions using that instance.
- Translation text is sent to MyMemory in the default configuration. Grammar and spelling text is sent to the configured LanguageTool URL. Ollama runs locally in the standard setup; selecting Groq sends prompt text to a hosted provider.
- The project has no user accounts. CORS is not authentication. Ignored-word endpoints expose shared state to anyone who can reach the API.
- DRF has anonymous IP-scoped limits, but throttle counts use the configured Django cache and are not a distributed/global quota in the current local setup.
- Development allows localhost origins and uses `DEBUG=True`. `check --deploy` reports HTTPS/HSTS and secure-cookie warnings in development. These options must be configured only after selecting a real HTTPS domain and trusted proxy; do not enable HSTS preload/subdomain policy blindly.
- Do not expose the development server or local providers to an untrusted network. A public demo needs an access boundary, user/data policy, persistent/shared rate limiting, provider quotas, a durable database, HTTPS/proxy configuration, and a host independent of the laptop.

## Known limitations

- MyMemory is a translation-memory service with variable context and quality. Live checks returned Unicode text in all eight directions, but some results were paraphrased or contained an unsupported added name. Review machine translations; the app does not promise accuracy.
- The tested local `qwen2.5:1.5b` model took about 53 seconds for one generation and 21 seconds for one improvement request through the proxy. It returned complete responses, but low-end hardware and longer prompts can be slower. No quality-reducing token limit was introduced to improve speed.
- The Text Checker returned the contextually appropriate “apples” as its first suggestion for “a few appls for lunch.” The broader suggestion list includes “apply”; this is provider suggestion ranking, not a hardcoded application correction.
- Local HTML routes and API health can be checked without a browser, but the final viewport/theme/keyboard/audio acceptance was not rendered in this environment. Chrome automation was blocked; see the final release report.
- SQLite and ignored-word state are for local development. No public production-readiness claim is made.

## Asset credits

- **Interface audio:** Pixabay “UI Pop Sound” (asset 316482) and “App Interface Click 2” (asset 476372), under the Pixabay Content License. The local raw MP3 files are excluded from Git and public distribution. See [`THIRD_PARTY_ASSETS.md`](THIRD_PARTY_ASSETS.md) for source links and license notes.
- **Icons:** Lucide React, ISC license; upstream license details are documented in `THIRD_PARTY_ASSETS.md`.
- **Illustrations:** project-authored Translator, Text Checker, Prompt Engineering, organic-background, empty-state, and responsive hero fallback SVG/JSX artwork. Four supplied Phase 03B hero SVG files remain local-only because redistribution rights were not established; they are not required by the published app. No stock image or remote image request is used.
- The project does not include Apple proprietary sounds, SF Symbols, or Apple fonts.

## Screenshots and demo

No screenshots or demo video are claimed as captured. Add only authentic application screenshots after manual review using the filename checklist in `docs/screenshots/README.md`. The 60-second narration plan is in [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md).

## Release status

The app is suitable for a **local portfolio demonstration after manual UI acceptance**. It is **not ready for unrestricted public production deployment** because the API has no user authentication, ignored-word state is shared, rate limits are process-local, and browser acceptance remains incomplete.
