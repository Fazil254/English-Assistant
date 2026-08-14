"""
Django settings for AI English Work Assistant.

This project is configured for personal, single-user use:
- No authentication / login system.
- SQLite by default (swap to PostgreSQL by changing DATABASES).
- CORS/ALLOWED_HOSTS are env-driven so the same settings file works for both
  local development and a free-tier cloud deployment (Render, PythonAnywhere, etc).
"""
import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-secret-key-change-me")
DEBUG = os.getenv("DEBUG", "True") == "True"

# In production, set ALLOWED_HOSTS to a comma-separated list, e.g.
# ALLOWED_HOSTS=your-app.onrender.com
_allowed_hosts_env = os.getenv("ALLOWED_HOSTS", "")
ALLOWED_HOSTS = ["localhost", "127.0.0.1"] + [
    h.strip() for h in _allowed_hosts_env.split(",") if h.strip()
]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    # Feature apps
    "translator",
    "grammar",
    "spellchecker",
    "prompt_generator",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # serves static files in production
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# Personal-use single-user app: SQLite is enough. Switch to Postgres by
# replacing this block with the commented example below.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}
# DATABASES = {
#     "default": {
#         "ENGINE": "django.db.backends.postgresql",
#         "NAME": os.getenv("DB_NAME", "ai_english_assistant"),
#         "USER": os.getenv("DB_USER", "postgres"),
#         "PASSWORD": os.getenv("DB_PASSWORD", ""),
#         "HOST": os.getenv("DB_HOST", "localhost"),
#         "PORT": os.getenv("DB_PORT", "5432"),
#     }
# }

AUTH_PASSWORD_VALIDATORS = []

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# No login system: every endpoint is open on the local machine.
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "EXCEPTION_HANDLER": "core.utils.responses.custom_exception_handler",
}

# Local dev: allow the Vite dev server on any localhost port.
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^http://localhost:\d+$",
    r"^http://127\.0\.0\.1:\d+$",
]
# Production: add your deployed frontend's exact URL(s) here, comma-separated,
# e.g. CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
_cors_env = os.getenv("CORS_ALLOWED_ORIGINS", "")
CORS_ALLOWED_ORIGINS = [o.strip() for o in _cors_env.split(",") if o.strip()]

# --- External / free-first service configuration ---
# Translation: "mymemory" (free, no key, works anywhere) or "libretranslate" (self-hosted).
TRANSLATION_PROVIDER = os.getenv("TRANSLATION_PROVIDER", "mymemory")
MYMEMORY_EMAIL = os.getenv("MYMEMORY_EMAIL", "")  # optional: raises free daily quota 10x
LIBRETRANSLATE_URL = os.getenv("LIBRETRANSLATE_URL", "http://localhost:5000")
LIBRETRANSLATE_API_KEY = os.getenv("LIBRETRANSLATE_API_KEY", "")

# Grammar/spelling: point at the public API in production (rate-limited but free),
# or your own self-hosted instance locally.
LANGUAGETOOL_URL = os.getenv("LANGUAGETOOL_URL", "http://localhost:8010/v2/check")

# AI (Prompt Generator): "groq" (free hosted API, works anywhere) or "ollama" (local only).
AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "llama3.1")

# Basic request-size guard (characters) applied by validators.
MAX_TEXT_LENGTH = 5000
