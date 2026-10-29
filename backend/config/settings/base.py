"""Settings shared by every environment. Values come from the environment / .env via python-decouple."""

from datetime import timedelta
from pathlib import Path

from corsheaders.defaults import default_headers as default_cors_headers
from decouple import Csv, config

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Overridden (and required) in production.
SECRET_KEY = config("SECRET_KEY", default="django-insecure-dev-only-key-not-for-production-use")
DEBUG = config("DEBUG", default=False, cast=bool)
ALLOWED_HOSTS = config("ALLOWED_HOSTS", default="localhost,127.0.0.1", cast=Csv())

DJANGO_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "django_filters",
]

LOCAL_APPS = [
    "apps.accounts",
    "apps.traders",
    "apps.claims",
    "apps.auctions",
    "apps.unions",
    "apps.payments",
    "apps.statistics",
    "apps.content",
    "apps.certificates",
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "corsheaders.middleware.CorsMiddleware",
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
        "DIRS": [BASE_DIR / "templates"],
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

DB_ENGINE = config("DB_ENGINE", default="django.db.backends.postgresql")

if DB_ENGINE.endswith("sqlite3"):
    # Quick local runs without Docker. Postgres is the supported database.
    DATABASES = {"default": {"ENGINE": DB_ENGINE, "NAME": BASE_DIR / config("DB_NAME", default="db.sqlite3")}}
else:
    DATABASES = {
        "default": {
            "ENGINE": DB_ENGINE,
            "NAME": config("DB_NAME", default="tcta_db"),
            "USER": config("DB_USER", default="postgres"),
            "PASSWORD": config("DB_PASSWORD", default="postgres"),
            "HOST": config("DB_HOST", default="localhost"),
            "PORT": config("DB_PORT", default="5432"),
            # Fail with an error instead of hanging when Postgres isn't running.
            "OPTIONS": {"connect_timeout": 5},
            # Reuse each worker's connection for a minute instead of opening one per request;
            # it is checked before reuse, so a dropped connection is replaced, not an error.
            "CONN_MAX_AGE": config("DB_CONN_MAX_AGE", default=60, cast=int),
            "CONN_HEALTH_CHECKS": True,
        }
    }

AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Africa/Dar_es_Salaam"
USE_I18N = True
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]

MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# Member uploads (claim evidence, later registration documents) are private: they are never served
# by URL, only through API views that check who is asking. Back this folder up with the database.
PRIVATE_MEDIA_ROOT = Path(config("PRIVATE_MEDIA_ROOT", default=str(BASE_DIR / "private")))

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
    "private": {"BACKEND": "django.core.files.storage.FileSystemStorage", "OPTIONS": {"location": PRIVATE_MEDIA_ROOT}},
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ("rest_framework_simplejwt.authentication.JWTAuthentication",),
    "DEFAULT_PERMISSION_CLASSES": ("rest_framework.permissions.IsAuthenticated",),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_FILTER_BACKENDS": (
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ),
    "DEFAULT_RENDERER_CLASSES": ("rest_framework.renderers.JSONRenderer",),
    "DEFAULT_THROTTLE_RATES": {
        "login": config("LOGIN_THROTTLE_RATE", default="10/min"),
        "token_refresh": "60/min",
        # The public membership application form and its status check (per IP).
        "applications": config("APPLICATION_THROTTLE_RATE", default="10/hour"),
        "application_status": "30/hour",
        "receipts": "20/hour",
        # The website's Contact form (per IP).
        "contact": config("CONTACT_THROTTLE_RATE", default="5/hour"),
        "password_reset": config("PASSWORD_RESET_THROTTLE_RATE", default="5/hour"),
        # The public Verify page and certificate QR codes (per IP).
        "certificate_verify": "60/hour",
    },
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=config("JWT_ACCESS_MINUTES", default=30, cast=int)),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=config("JWT_REFRESH_DAYS", default=7, cast=int)),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "ALGORITHM": "HS256",
    "SIGNING_KEY": SECRET_KEY,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

# The refresh token lives in an httpOnly cookie that only the sign-in endpoints receive (page scripts can't
# read it); the website sends it with `credentials: 'include'`, so CORS must allow credentials.
REFRESH_COOKIE_NAME = "tcta_refresh"
REFRESH_COOKIE_PATH = "/api/auth/"
REFRESH_COOKIE_SECURE = config("REFRESH_COOKIE_SECURE", default=False, cast=bool)
# Lax works when the website and API share a site (tcta.co.tz and api.tcta.co.tz, or one address).
# Use None (with Secure) only if they are on different domains.
REFRESH_COOKIE_SAMESITE = config("REFRESH_COOKIE_SAMESITE", default="Lax")
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = (*default_cors_headers, "x-tcta-client")
# Sent by the website on refresh/logout; a form on another site cannot add it (CSRF protection).
CLIENT_HEADER = "X-TCTA-Client"

CORS_ALLOWED_ORIGINS = config(
    "CORS_ALLOWED_ORIGINS",
    default="http://localhost:5173,http://127.0.0.1:5173",
    cast=Csv(),
)


EMAIL_BACKEND = config("EMAIL_BACKEND", default="django.core.mail.backends.console.EmailBackend")
EMAIL_HOST = config("EMAIL_HOST", default="")
EMAIL_PORT = config("EMAIL_PORT", default=587, cast=int)
EMAIL_HOST_USER = config("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD", default="")
EMAIL_USE_TLS = config("EMAIL_USE_TLS", default=True, cast=bool)
# Seconds to wait for the mail server, so a server that stops answering can't hang a request.
EMAIL_TIMEOUT = config("EMAIL_TIMEOUT", default=20, cast=int)
DEFAULT_FROM_EMAIL = config("DEFAULT_FROM_EMAIL", default="noreply@tcta.local")
# Staff are signed out after this many hours without using the system (members: JWT_REFRESH_DAYS).
STAFF_SESSION_HOURS = config("STAFF_SESSION_HOURS", default=2, cast=int)
# The website's address, for links in emails (set-password, application status, ...).
FRONTEND_URL = config("FRONTEND_URL", default="http://localhost:5173")
# TCTA's own inbox(es) for notices: new applications, receipts, contact messages, claims.
TCTA_NOTIFY_EMAILS = config("TCTA_NOTIFY_EMAILS", default="", cast=Csv())
# Refuse email addresses whose domain can't receive mail (Contact form, replies); see apps/email_check.py.
EMAIL_DOMAIN_CHECK = config("EMAIL_DOMAIN_CHECK", default=True, cast=bool)
# Messages in Admin › Messages › Deleted are removed for good after this many days.
DELETED_MESSAGES_DAYS = config("DELETED_MESSAGES_DAYS", default=30, cast=int)
# How long set-password links (forgot password, new accounts) work.
PASSWORD_RESET_TIMEOUT = config("PASSWORD_LINK_DAYS", default=3, cast=int) * 24 * 60 * 60

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {"format": "{levelname} {asctime} {name} {message}", "style": "{"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "verbose"},
    },
    "root": {"handlers": ["console"], "level": config("LOG_LEVEL", default="INFO")},
}
