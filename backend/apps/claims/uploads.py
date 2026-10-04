from pathlib import PurePath

from rest_framework.exceptions import ValidationError

# Same rules as the registration documents: PDF, JPEG or PNG, up to 10MB each.
CONTENT_TYPES = {".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}
MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_FILES = 5


def content_type_for(name: str) -> str:
    """The type we serve a file as, decided by its extension (never by what the browser claimed)."""
    return CONTENT_TYPES.get(PurePath(name).suffix.lower(), "application/octet-stream")


def validated_files(request) -> list:
    """The `files` uploaded with a request, or a 400 explaining what is wrong with them."""
    files = request.FILES.getlist("files")
    errors = []
    if len(files) > MAX_FILES:
        errors.append(f"Attach at most {MAX_FILES} files at a time.")
    for upload in files:
        if PurePath(upload.name).suffix.lower() not in CONTENT_TYPES:
            errors.append(f"{upload.name}: only PDF, JPEG and PNG files can be attached.")
        elif upload.size > MAX_FILE_SIZE:
            errors.append(f"{upload.name}: files must be 10MB or smaller.")
    if errors:
        raise ValidationError({"files": errors})
    return files
