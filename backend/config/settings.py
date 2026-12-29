"""Django settings for the AI English Work Assistant.

Development keeps the existing local workflow. Production requires explicit,
secure environment configuration and an explicit acknowledgement that the API
has no user authentication.
"""
import os
from pathlib import Path
from urllib.parse import urlparse

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _env_bool(name, default=False):
    value = os.getenv(name)
    if value is None:
        return default
    normalized = value.strip().lower()
    if normalized in {"1", "true", "yes", "on"}:
        return True
    if normalized in {"0", "false", "no", "off"}:
        return False
    raise ImproperlyConfigured(f"{name} must be set to true or false.")


def validate_production_configuration(*, secret_key, allowed_hosts, cors_origins,
                                      allow_unauthenticated_api):
    """Fail closed before an unauthenticated API is accidentally deployed."""
    if not secret_key or len(secret_key) < 50 or len(set(secret_key)) < 5:
        raise ImproperlyConfigured("Production requires a unique SECRET_KEY of at least 50 characters.")
    if not allowed_hosts or "*" in allowed_hosts:
        raise ImproperlyConfigured("Production requires explicit ALLOWED_HOSTS; wildcards are not allowed.")
    if any(host.startswith(".") for host in allowed_hosts):
        raise ImproperlyConfigured("Production ALLOWED_HOSTS must use exact hostnames.")
    if not cors_origins:
        raise ImproperlyConfigured("Production requires explicit CORS_ALLOWED_ORIGINS.")
    parsed_origins = [urlparse(origin) for origin in cors_origins]
    if any(origin.scheme != "https" or not origin.netloc or origin.path or origin.query or origin.fragment
           or origin.username or origin.password for origin in parsed_origins):
        raise ImproperlyConfigured("Production CORS_ALLOWED_ORIGINS must contain HTTPS origins only.")
    if not allow_unauthenticated_api:
        raise ImproperlyConfigured(
            "This application has no user authentication. Set ALLOW_UNAUTHENTICATED_API=true "
            "only when deployment access is restricted by a trusted network or hosting access control."
        )


DJANGO_ENV = os.getenv("DJANGO_ENV", "development").strip().lower()
if DJANGO_ENV not in {"development", "production"}:
    raise ImproperlyConfigured("DJANGO_ENV must be 'development' or 'production'.")
IS_PRODUCTION = DJANGO_ENV == "production"
DEBUG = _env_bool("DEBUG", default=not IS_PRODUCTION)

_secret_key = os.getenv("SECRET_KEY", "").strip()
if IS_PRODUCTION:
    _raw_hosts = os.getenv("ALLOWED_HOSTS", "")
    ALLOWED_HOSTS = [host.strip() for host in _raw_hosts.split(",") if host.strip()]
    _raw_cors = os.getenv("CORS_ALLOWED_ORIGINS", "")
    CORS_ALLOWED_ORIGINS = [origin.strip().rstrip("/") for origin in _raw_cors.split(",") if origin.strip()]
    validate_production_configuration(
        secret_key=_secret_key,
        allowed_hosts=ALLOWED_HOSTS,
        cors_origins=CORS_ALLOWED_ORIGINS,
        allow_unauthenticated_api=_env_bool("ALLOW_UNAUTHENTICATED_API", False),
    )
    if DEBUG:
        raise ImproperlyConfigured("DEBUG must be false when DJANGO_ENV=production.")
    SECRET_KEY = _secret_key
else:
    # A development-only fallback preserves local setup; it is never accepted
    # when DJANGO_ENV=production.
    SECRET_KEY = _secret_key or "dev-only-not-for-production-secret-key-change-before-use"
    _raw_hosts = os.getenv("ALLOWED_HOSTS", "")
    ALLOWED_HOSTS = ["localhost", "127.0.0.1"] + [
        host.strip() for host in _raw_hosts.split(",") if host.strip()
    ]
    _raw_cors = os.getenv("CORS_ALLOWED_ORIGINS", "")
    CORS_ALLOWED_ORIGINS = [origin.strip() for origin in _raw_cors.split(",") if origin.strip()]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "translator",
    "grammar",
    "spellchecker",
    "prompt_generator",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.debug",
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]
WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}
AUTH_PASSWORD_VALIDATORS = []
LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {"staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"}}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.ScopedRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": os.getenv("API_ANON_RATE", "120/hour"),
        "translation": os.getenv("API_TRANSLATION_RATE", "30/hour"),
        "language": os.getenv("API_LANGUAGE_RATE", "60/hour"),
        "ai": os.getenv("API_AI_RATE", "10/hour"),
        "ignored_write": os.getenv("API_IGNORED_WRITE_RATE", "30/hour"),
    },
    "EXCEPTION_HANDLER": "core.utils.responses.custom_exception_handler",
}

# Vite is local in development. Production uses only exact configured origins.
CORS_ALLOWED_ORIGIN_REGEXES = [] if IS_PRODUCTION else [
    r"^http://localhost:\d+$",
    r"^http://127\.0\.0\.1:\d+$",
]
CSRF_TRUSTED_ORIGINS = [origin for origin in CORS_ALLOWED_ORIGINS if origin.startswith("https://")]

SECURE_SSL_REDIRECT = _env_bool("SECURE_SSL_REDIRECT", default=IS_PRODUCTION)
SECURE_HSTS_SECONDS = int(os.getenv("SECURE_HSTS_SECONDS", "31536000" if IS_PRODUCTION else "0"))
SECURE_HSTS_INCLUDE_SUBDOMAINS = _env_bool("SECURE_HSTS_INCLUDE_SUBDOMAINS", False)
SECURE_HSTS_PRELOAD = _env_bool("SECURE_HSTS_PRELOAD", False)
SESSION_COOKIE_SECURE = _env_bool("SESSION_COOKIE_SECURE", default=IS_PRODUCTION)
CSRF_COOKIE_SECURE = _env_bool("CSRF_COOKIE_SECURE", default=IS_PRODUCTION)
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

# Providers and bounds.
TRANSLATION_PROVIDER = os.getenv("TRANSLATION_PROVIDER", "mymemory")
MYMEMORY_EMAIL = os.getenv("MYMEMORY_EMAIL", "")
MYMEMORY_USE_SYSTEM_PROXY = os.getenv("MYMEMORY_USE_SYSTEM_PROXY", "false").strip().lower() in {"1", "true", "yes", "on"}
LIBRETRANSLATE_URL = os.getenv("LIBRETRANSLATE_URL", "http://localhost:5000")
LIBRETRANSLATE_API_KEY = os.getenv("LIBRETRANSLATE_API_KEY", "")
LANGUAGETOOL_URL = os.getenv("LANGUAGETOOL_URL", "http://localhost:8010/v2/check")
AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "llama3.1")
MAX_TEXT_LENGTH = int(os.getenv("MAX_TEXT_LENGTH", "5000"))
MAX_AI_OUTPUT_LENGTH = int(os.getenv("MAX_AI_OUTPUT_LENGTH", "20000"))
DATA_UPLOAD_MAX_MEMORY_SIZE = int(os.getenv("DATA_UPLOAD_MAX_MEMORY_SIZE", "200000"))
DATA_UPLOAD_MAX_NUMBER_FIELDS = 100
