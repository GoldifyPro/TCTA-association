"""Test settings: in-memory SQLite, fast hashing, no outgoing email."""

import tempfile

from .base import *  # noqa: F403
from .base import REST_FRAMEWORK, STORAGES

DEBUG = False

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}

PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
# No DNS lookups in tests; the email check has its own tests with a fake resolver.
EMAIL_DOMAIN_CHECK = False

REST_FRAMEWORK = {
    **REST_FRAMEWORK,
    "DEFAULT_THROTTLE_RATES": {**REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"], "login": "5/min"},
}

# Uploaded files go to a throwaway folder.
STORAGES = {
    **STORAGES,
    "private": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
        "OPTIONS": {"location": tempfile.mkdtemp(prefix="tcta-test-private-")},
    },
}
