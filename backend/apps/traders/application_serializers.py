import json

from rest_framework import serializers

from .applications import application_flags
from .models import Application, ApplicationDirector, ApplicationDocument, ApplicationEvent

REQUIRED_KINDS = set(ApplicationDocument.REQUIRED)


class ApplicationSubmitSerializer(serializers.ModelSerializer):
    """The public Registration form. Files are read separately by the view (`doc_*`, `director_photo_<n>`)."""

    directors = serializers.CharField(write_only=True, help_text='JSON: [{"name": "...", "contact": "..."}, ...]')

    class Meta:
        model = Application
        fields = [
            "company_name",
            "brela_number",
            "tin_number",
            "location",
            "contact_phone",
            "contact_email",
            "directors",
        ]

    def validate_contact_email(self, value: str) -> str:
        return value.strip().lower()

    def validate_directors(self, value: str) -> list[dict]:
        try:
            directors = json.loads(value)
        except ValueError as error:
            raise serializers.ValidationError("Directors could not be read.") from error
        if not isinstance(directors, list):
            raise serializers.ValidationError("Directors could not be read.")
        cleaned = [
            {"full_name": str(d.get("name", "")).strip(), "contact_number": str(d.get("contact", "")).strip()}
            for d in directors
            if isinstance(d, dict)
        ]
        cleaned = [d for d in cleaned if d["full_name"] or d["contact_number"]]
        if not cleaned:
            raise serializers.ValidationError("Add at least one director.")
        if any(not d["full_name"] or not d["contact_number"] for d in cleaned):
            raise serializers.ValidationError("Every director needs a full name and a contact number.")
        if len(cleaned) > 20:
            raise serializers.ValidationError("At most 20 directors.")
        return cleaned


class ApplicationStatusRequestSerializer(serializers.Serializer):
    """The applicant's email plus their application number or, if they lost it, their TIN number."""

    email = serializers.EmailField()
    application_id = serializers.CharField(required=False, allow_blank=True)
    tin_number = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data: dict) -> dict:
        if not data.get("application_id", "").strip() and not data.get("tin_number", "").strip():
            raise serializers.ValidationError("Enter your application number or your TIN number.")
        return data


class ApplicationStatusSerializer(serializers.ModelSerializer):
    """What an applicant may see about their own application (frontend `ApplicationStatusInfo`)."""

    class Meta:
        model = Application
        fields = ["application_id", "company_name", "status", "submitted_at", "rejection_reason"]


class ApplicationSummarySerializer(serializers.ModelSerializer):
    """A row in Admin › Document Verification (frontend `ApplicationSummary`)."""

    documents_submitted = serializers.SerializerMethodField()
    documents_required = serializers.SerializerMethodField()
    documents_checked = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = [
            "application_id",
            "company_name",
            "status",
            "submitted_at",
            "decided_at",
            "documents_submitted",
            "documents_required",
            "documents_checked",
        ]

    def get_documents_submitted(self, application: Application) -> int:
        return len(application.documents.all())

    def get_documents_required(self, application: Application) -> int:
        return len(REQUIRED_KINDS)

    def get_documents_checked(self, application: Application) -> int:
        return sum(1 for doc in application.documents.all() if doc.checked_at and doc.kind in REQUIRED_KINDS)


class ApplicationDirectorSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="full_name")
    contact = serializers.CharField(source="contact_number")
    has_photo = serializers.SerializerMethodField()

    class Meta:
        model = ApplicationDirector
        fields = ["id", "name", "contact", "has_photo"]

    def get_has_photo(self, director: ApplicationDirector) -> bool:
        return bool(director.photo)


class ApplicationDocumentSerializer(serializers.ModelSerializer):
    required = serializers.SerializerMethodField()
    checked_by = serializers.CharField(source="checked_by.display_name", default=None)

    class Meta:
        model = ApplicationDocument
        fields = ["id", "kind", "name", "size", "required", "checked_at", "checked_by"]

    def get_required(self, document: ApplicationDocument) -> bool:
        return document.kind in REQUIRED_KINDS


class ApplicationEventSerializer(serializers.ModelSerializer):
    at = serializers.DateTimeField(source="created_at")
    author = serializers.SerializerMethodField()

    class Meta:
        model = ApplicationEvent
        fields = ["at", "author", "action", "note"]

    def get_author(self, event: ApplicationEvent) -> str:
        return event.author.display_name if event.author else "Applicant"


class ApplicationDetailSerializer(ApplicationSummarySerializer):
    """Everything the admin's application modal shows (frontend `ApplicationDetail`)."""

    directors = ApplicationDirectorSerializer(many=True)
    documents = ApplicationDocumentSerializer(many=True)
    history = ApplicationEventSerializer(source="events", many=True)
    flags = serializers.SerializerMethodField()
    member_id = serializers.CharField(source="trader.member_id", default=None)

    class Meta(ApplicationSummarySerializer.Meta):
        fields = [
            *ApplicationSummarySerializer.Meta.fields,
            "brela_number",
            "tin_number",
            "location",
            "contact_phone",
            "contact_email",
            "rejection_reason",
            "member_id",
            "directors",
            "documents",
            "history",
            "flags",
        ]

    def get_flags(self, application: Application) -> list[dict]:
        return application_flags(application)
