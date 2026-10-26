"""Rules for files members and applicants upload (claim evidence, registration documents, photos).

Uploads live in the `private` storage: never served by URL, only through API views that check
who is asking.
"""

import hashlib
from pathlib import PurePath

from django.core.files.storage import storages
from rest_framework.exceptions import ValidationError

# PDF, JPEG or PNG, up to 10MB each; the frontend's `src/lib/files.ts` applies the same rules.
CONTENT_TYPES = {".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}
IMAGE_TYPES = {".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_PHOTO_SIZE = 5 * 1024 * 1024
MAX_FILES = 5


def private_storage():
    return storages["private"]


def file_digest(file) -> str:
    """SHA-256 of a file's content: the same file uploaded twice has the same digest, whatever its name."""
    digest = hashlib.sha256()
    for chunk in file.chunks():
        digest.update(chunk)
    file.seek(0)
    return digest.hexdigest()


def content_type_for(name: str) -> str:
    """The type we serve a file as, decided by its extension (never by what the browser claimed)."""
    return CONTENT_TYPES.get(PurePath(name).suffix.lower(), "application/octet-stream")


def file_problem(upload, *, images_only: bool = False) -> str | None:
    """What is wrong with one uploaded file, if anything."""
    suffix = PurePath(upload.name).suffix.lower()
    if images_only:
        if suffix not in IMAGE_TYPES:
            return f"{upload.name}: only JPEG and PNG photos can be uploaded."
        if upload.size > MAX_PHOTO_SIZE:
            return f"{upload.name}: photos must be 5MB or smaller."
        return None
    if suffix not in CONTENT_TYPES:
        return f"{upload.name}: only PDF, JPEG and PNG files can be attached."
    if upload.size > MAX_FILE_SIZE:
        return f"{upload.name}: files must be 10MB or smaller."
    return None


def validated_files(request, field: str = "files") -> list:
    """The files uploaded under `field` (at most five), or a 400 explaining what is wrong with them."""
    files = request.FILES.getlist(field)
    errors = [f"Attach at most {MAX_FILES} files at a time."] if len(files) > MAX_FILES else []
    errors += [problem for upload in files if (problem := file_problem(upload))]
    if errors:
        raise ValidationError({field: errors})
    return files
