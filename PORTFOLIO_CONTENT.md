# Portfolio Content: AI English Work Assistant

## Project title
AI English Work Assistant

## Short description
A locally runnable personal productivity app that brings English–Malayalam translation, grammar and spelling review, ignored-word management, and AI prompt drafting into one React and Django interface.

## Case study

### Problem
Writing practice often means moving between separate translation, proofreading, and prompt-writing tools. That adds friction and can send text to multiple services without making the privacy boundary clear.

### Solution
This project brings those workflows together in a five-page interface. The React frontend calls a Django API. LanguageTool and Ollama can run locally, while translation uses MyMemory. The app is designed for a single person's local workflow, not for open public access.

### Features
- English to Malayalam and Malayalam to English translation.
- Grammar and spelling checks with suggested corrections.
- Ignored-word list for spelling review.
- AI prompt generation and improvement using local Ollama by default.
- Dashboard, Translator, Text Checker, Prompt Generator, and Settings pages.
- Light/dark appearance preference.

### Technical architecture
- React 18, React Router, Vite, Axios and Lucide icons.
- Django 5.2 LTS, Django REST Framework and Python 3.14.
- SQLite for local development.
- MyMemory translation API; local LanguageTool 6.6; Ollama with `qwen2.5:1.5b`.
- Windows PowerShell scripts start and stop local services bound to loopback.

### Development challenges
- Recovering and modernizing Django dependencies for Python 3.14 while preserving the existing SQLite database.
- Removing tracked generated dependencies, bytecode and the database from the Git index without deleting their local copies.
- Handling variable AI output, including malformed/incomplete prompt-improvement responses.
- Working around provider proxy behavior while keeping project network settings scoped to local processes.
- Documenting the distinction between successful API integration checks and unverified browser layout/accessibility checks.

### Engineering improvements
- Updated Django dependencies and frontend lockfile packages; vulnerability audits reported no known issues at the recorded check time.
- Added request validation, service timeouts, provider error handling, AI response validation and a health endpoint.
- Added regression tests for malformed/incomplete AI outputs and provider errors.
- Added local-service startup/stop scripts and Git ignore coverage for secrets, local services, databases, caches and build output.
- Clarified privacy, quota and hosting limitations in the documentation.

### Verified test results
Latest recorded automated result before Phase 09: 35 Django tests passed; Django system checks and migration dry-run passed; `pip check`, `pip-audit`, `npm audit`, `npm ls` and frontend production build passed. Phase 09 final results are in `FINAL_RELEASE_REPORT.md` (a local, ignored audit artifact). Browser UI tests have not passed: they remain pending manual verification. No screenshots or demo recording are being claimed.

### Technology tags
`React` `Django` `Python` `Vite` `Django REST Framework` `SQLite` `LanguageTool` `Ollama` `MyMemory` `Local AI` `PowerShell`

### GitHub
Configured project remote: [Fazil254/English-Assistant](https://github.com/Fazil254/English-Assistant). Remote access and current remote contents were not verified as part of this phase.

### Deployment status
**Local portfolio project; not publicly deployed.** No live URL exists or is claimed. The project is not production-ready for unrestricted public access because it lacks authentication, ignored-word data is shared, throttling is process-local, and hosted capacity/provider boundaries have not been provisioned.
