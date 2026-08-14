# AI English Work Assistant

A personal English productivity tool: translate (English ⇄ Malayalam), and check
spelling/grammar in one simple page — no login, no clutter.

Built for **personal use, no login**. Free/open-source tools power everything;
no API keys required to get it running (though quality depends on which free
services you actually run — see notes below).

**Three tools only, on purpose:** Translator, Text Checker (spelling + grammar
combined), and Prompt Generator. Rewrite, History, and Saved Prompts were removed
to keep this simple and fast to actually use day to day.

## Stack

- **Frontend:** React + Vite, plain CSS, `react-router-dom`, `axios`
- **Backend:** Django + Django REST Framework, SQLite
- **Grammar & spelling:** [LanguageTool](https://languagetool.org/) (self-hosted or public API)
- **Translation:** [LibreTranslate](https://libretranslate.com/) (self-hosted or public instance)
- **AI (rewrite, prompt generation):** [Ollama](https://ollama.com/) running a local model

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # edit if your service URLs differ
python manage.py migrate
python manage.py runserver
```

Backend runs at `http://localhost:8000`.

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` calls to the Django backend.

## 3. The free/open-source services

None of these are required just to load the app — but each tool will show a clear
"service unavailable" message until its backing service is running.

### LanguageTool (Grammar + Spelling)
Easiest: run it locally with Docker —
```bash
docker run -d -p 8010:8010 erikvl87/languagetool
```
This matches the default `LANGUAGETOOL_URL` in `.env.example`. Alternatively, point
`LANGUAGETOOL_URL` at the public API (`https://api.languagetool.org/v2/check`) — it works,
but has rate limits.

### LibreTranslate (Translator)
```bash
docker run -d -p 5000:5000 libretranslate/libretranslate
```
**Note on quality:** Malayalam is a lower-resource language for machine translation.
LibreTranslate's English↔Malayalam quality is noticeably rougher than a commercial
engine like Google Translate. If translation quality matters more than staying fully
free, this is the one component worth reconsidering later — the service layer
(`backend/core/services/translation_service.py`) is written so a different provider
can be swapped in without touching any other file.

### Ollama (AI Rewrite + Prompt Generator)
```bash
ollama pull llama3.1
ollama serve
```
**Note on hardware:** local LLM quality and speed depend heavily on your machine.
A model like `llama3.1` (8B) needs roughly 8GB+ of free RAM to run at a usable speed;
without a GPU, responses can take a while. If your machine struggles, try a smaller
model (e.g. `llama3.2` or `phi3`) and update `AI_MODEL` in `.env`.

## 4. What was intentionally left out of this build

Per the "personal use" requirement:
- **No login/authentication.** Every tool and every saved item is available immediately,
  stored in one local SQLite database with no `user` field anywhere.
- **No landing/marketing page.** The Dashboard is the home page.

## 5. How the Text Checker works

One text box. Two buttons at the bottom: **Fix Spelling** and **Fix Grammar**.

Clicking either one **applies the corrections immediately** in the box — no extra
click needed. Below, a table lists every change that was made (spelling and grammar
both use the same table, tagged by type), each with a single **Ignore** button.

Hitting **Ignore** on a row:
- Reverts just that one change back to your original wording.
- If it was a spelling correction, the word is also added to a permanent whitelist
  (manage it anytime in **Settings → Ignored words**) — so a name or brand word only
  ever needs to be taught once, and it's never flagged again in spelling *or* grammar.

The spell checker also never touches capitalized words mid-sentence in the first place
(treated as likely proper nouns), so most names are skipped automatically before you
ever see them in the table.

## 6. Hosting it online for free

Everything below is free, no credit card required anywhere. The trade-off: a few
of the "free/self-hosted" services from section 3 can't run on a free host at all
(Ollama needs real, persistent compute), so this swaps them for free **hosted APIs**
instead. The code already supports both — you just flip an environment variable.

| Piece | Local dev | Free hosted deploy |
|---|---|---|
| Frontend | `npm run dev` | **Vercel** (free) |
| Backend | `python manage.py runserver` | **Render** free web service |
| Translation | LibreTranslate (Docker) | **MyMemory API** (free, no key) |
| Grammar/Spelling | LanguageTool (Docker) | **public LanguageTool API** (free) |
| AI (Prompt Generator) | Ollama (local) | **Groq API** (free, no card) |

### Step 1 — Push the project to GitHub

Both Render and Vercel deploy by connecting to a GitHub repo.

```bash
cd ai-english-assistant
git init
git add .
git commit -m "Initial commit"
```
Create a new repo on GitHub, then:
```bash
git remote add origin https://github.com/YOUR-USERNAME/ai-english-assistant.git
git branch -M main
git push -u origin main
```

### Step 2 — Get one free API key (Groq, for the Prompt Generator)

1. Go to **console.groq.com**, sign up (no credit card).
2. Click **API Keys → Create API Key**, copy it. You'll paste this into Render in Step 3.

*(No key is needed for translation or grammar — MyMemory and the public LanguageTool
API both work with zero signup.)*

### Step 3 — Deploy the backend on Render

1. Go to **render.com**, sign up, click **New + → Web Service**.
2. Connect your GitHub repo.
3. Render should detect `backend/render.yaml` automatically and offer to use it —
   accept that ("Apply"). If it doesn't detect it, configure manually:
   - **Root Directory:** `backend`
   - **Build Command:** `./build.sh`
   - **Start Command:** `gunicorn config.wsgi:application`
   - **Plan:** Free
4. Under **Environment**, set these variables:
   ```
   SECRET_KEY=<click "Generate" — Render can do this for you>
   DEBUG=False
   ALLOWED_HOSTS=.onrender.com
   CORS_ALLOWED_ORIGINS=          (leave blank for now — Step 5 fills this in)
   TRANSLATION_PROVIDER=mymemory
   LANGUAGETOOL_URL=https://api.languagetool.org/v2/check
   AI_PROVIDER=groq
   GROQ_API_KEY=<paste the key from Step 2>
   AI_MODEL=llama-3.3-70b-versatile
   ```
5. Click **Create Web Service**. First deploy takes a few minutes. When it's done,
   copy your backend's URL — something like `https://ai-english-assistant-backend.onrender.com`.

### Step 4 — Deploy the frontend on Vercel

1. Go to **vercel.com**, sign up, click **Add New → Project**.
2. Import the same GitHub repo.
3. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (auto-detected)
4. Under **Environment Variables**, add:
   ```
   VITE_API_BASE_URL=https://ai-english-assistant-backend.onrender.com/api
   ```
   (use the actual URL you copied in Step 3, with `/api` on the end)
5. Click **Deploy**. When it finishes, you'll get a URL like
   `https://ai-english-assistant.vercel.app` — that's your live site.

### Step 5 — Connect the two (finish CORS)

Go back to Render → your backend service → **Environment**, and set:
```
CORS_ALLOWED_ORIGINS=https://ai-english-assistant.vercel.app
```
(your actual Vercel URL from Step 4). Save — Render redeploys automatically.

Open your Vercel URL. Everything should work now.

### Things to know about the free tier

- **Cold starts:** Render's free web service spins down after 15 minutes of no
  traffic. The first request after that takes 30–50 seconds to wake back up —
  normal, not a bug. Every request after that is fast until it sleeps again.
- **Data resets on redeploy:** Render's free plan doesn't persist the SQLite file
  across deploys, so your ignored-words list clears out each time you push new
  code. Fine for personal use; if it bothers you, Render also offers a free
  PostgreSQL database (expires after 90 days, then you'd recreate it).
- **Translation quota:** MyMemory's free tier is ~5,000 characters/day per IP
  (50,000/day if you set `MYMEMORY_EMAIL` in Render's env vars — no signup needed,
  just add the parameter). Plenty for personal use.
- **Groq rate limits:** generous for personal use, but if the Prompt Generator
  ever returns a "rate-limited" error, wait a minute and try again.



```
backend/
  config/                Django settings, root urls
  core/services/          translation, grammar, spelling, AI, prompt logic
  translator/ grammar/ spellchecker/ prompt_generator/   one app per tool

frontend/
  src/api/                one file per backend resource
  src/components/         Sidebar, buttons, empty/error states
  src/pages/
    Dashboard.jsx
    Translator.jsx
    TextChecker.jsx        combined spelling + grammar
    PromptGenerator.jsx
    Settings.jsx            theme + ignored-words list
```

## Future ideas (not built)

Rewrite tool, history log, saved-prompt library, vocabulary builder, daily practice
mode, pronunciation help, voice input, browser extension — all intentionally left out
to keep this small. The service-layer abstraction (`core/services/`) makes it
straightforward to add any of these back later, or swap a free tool for a paid one.
