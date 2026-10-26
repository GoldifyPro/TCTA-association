"""Production. Every secret must come from the environment; missing values fail at startup (email is optional)."""

from decouple import Csv, config

from .base import *  # noqa: F403
from .base import BASE_DIR, MIDDLEWARE, REST_FRAMEWORK, SIMPLE_JWT, STORAGES

DEBUG = False
SECRET_KEY = config("SECRET_KEY")
SIMPLE_JWT = {**SIMPLE_JWT, "SIGNING_KEY": SECRET_KEY}
ALLOWED_HOSTS = config("ALLOWED_HOSTS", cast=Csv())
CORS_ALLOWED_ORIGINS = config("CORS_ALLOWED_ORIGINS", cast=Csv())
CSRF_TRUSTED_ORIGINS = config("CSRF_TRUSTED_ORIGINS", default="", cast=Csv())
# Links in emails point at the website: the first allowed origin unless set.
FRONTEND_URL = config("FRONTEND_URL", default=CORS_ALLOWED_ORIGINS[0] if CORS_ALLOWED_ORIGINS else "")

# Behind a TLS-terminating proxy (nginx / load balancer).
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
# Rate limits (login, contact form, applications) count per visitor IP. Behind NUM_PROXIES proxies the
# visitor is the address the nearest proxy added to X-Forwarded-For; anything before it can be made up.
REST_FRAMEWORK = {**REST_FRAMEWORK, "NUM_PROXIES": config("NUM_PROXIES", default=1, cast=int)}
SECURE_SSL_REDIRECT = config("SECURE_SSL_REDIRECT", default=True, cast=bool)
SECURE_HSTS_SECONDS = config("SECURE_HSTS_SECONDS", default=60 * 60 * 24 * 30, cast=int)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SESSION_COOKIE_SECURE = True
REFRESH_COOKIE_SECURE = config("REFRESH_COOKIE_SECURE", default=True, cast=bool)
CSRF_COOKIE_SECURE = True

MIDDLEWARE = [MIDDLEWARE[0], "whitenoise.middleware.WhiteNoiseMiddleware", *MIDDLEWARE[1:]]
STORAGES = {
    **STORAGES,
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}

# A cache shared by all gunicorn workers, so rate limits (login, forms) count every request:
# Redis when REDIS_CACHE_URL is set, otherwise files on disk (fine for one small server).
REDIS_CACHE_URL = config("REDIS_CACHE_URL", default="")
CACHES = {
    "default": (
        {"BACKEND": "django.core.cache.backends.redis.RedisCache", "LOCATION": REDIS_CACHE_URL}
        if REDIS_CACHE_URL
        else {
            "BACKEND": "django.core.cache.backends.filebased.FileBasedCache",
            "LOCATION": config("FILE_CACHE_DIR", default=str(BASE_DIR / "cache")),
        }
    )
}

# Optional until TCTA chooses an email provider (the system sends no emails yet). With EMAIL_HOST set,
# mail goes out by SMTP using EMAIL_HOST_USER / EMAIL_HOST_PASSWORD from base; without it, it is only logged.
EMAIL_BACKEND = (
    "django.core.mail.backends.smtp.EmailBackend"
    if config("EMAIL_HOST", default="")
    else "django.core.mail.backends.console.EmailBackend"
)
