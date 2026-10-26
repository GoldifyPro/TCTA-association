import json

from rest_framework import serializers

from apps.payments.models import PaymentSettings, Receipt

from .applications import amount_confirmed, application_flags, same_files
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


class ApplicantReceiptSerializer(serializers.ModelSerializer):
    """A receipt as the applicant sees it (frontend `ApplicationReceipt`)."""

    class Meta:
        model = Receipt
        fields = ["id", "method", "reference", "amount", "paid_on", "status", "rejection_reason", "submitted_at"]


class AdminReceiptSerializer(ApplicantReceiptSerializer):
    reviewed_by = serializers.CharField(source="reviewed_by.display_name", default=None)
    duplicate_reference = serializers.BooleanField(read_only=True)

    class Meta(ApplicantReceiptSerializer.Meta):
        fields = [
            *ApplicantReceiptSerializer.Meta.fields,
            "name",
            "size",
            "reviewed_at",
            "reviewed_by",
            "duplicate_reference",
        ]


class ReceiptSubmitSerializer(serializers.ModelSerializer):
    """Body of the public receipt upload; `email` + `application_id` identify the applicant, `file` is the receipt."""

    email = serializers.EmailField(write_only=True)
    application_id = serializers.CharField(write_only=True)

    class Meta:
        model = Receipt
        fields = ["email", "application_id", "method", "reference", "amount", "paid_on"]

    def validate_reference(self, value: str) -> str:
        return value.strip()

    def validate_amount(self, value: int) -> int:
        if value <= 0:
            raise serializers.ValidationError("Enter the amount you paid.")
        return value


class ApplicationStatusSerializer(serializers.ModelSerializer):
    """What an applicant may see about their own application (frontend `ApplicationStatusInfo`)."""

    amount_due = serializers.SerializerMethodField()
    receipts = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = [
            "application_id",
            "company_name",
            "status",
            "submitted_at",
            "rejection_reason",
            "amount_due",
            "receipts",
        ]

    def get_amount_due(self, application: Application) -> int:
        return PaymentSettings.current().joining_total

    def get_receipts(self, application: Application) -> list[dict]:
        return ApplicantReceiptSerializer(application.receipts.all(), many=True).data


class ApplicationSummarySerializer(serializers.ModelSerializer):
    """A row in Admin › Membership Applications (frontend `ApplicationSummary`)."""

    documents_submitted = serializers.SerializerMethodField()
    documents_required = serializers.SerializerMethodField()
    documents_checked = serializers.SerializerMethodField()
    receipts_pending = serializers.SerializerMethodField()
    member_id = serializers.CharField(source="trader.member_id", default=None)
    # Activation creates the member with today as its approval date.
    activated_on = serializers.DateField(source="trader.approval_date", default=None)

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
            "receipts_pending",
            "member_id",
            "activated_on",
            "rejection_reason",
            # For the search on Admin › Membership Applications.
            "contact_email",
            "tin_number",
            "brela_number",
        ]

    def get_documents_submitted(self, application: Application) -> int:
        return len(application.documents.all())

    def get_documents_required(self, application: Application) -> int:
        return len(REQUIRED_KINDS)

    def get_documents_checked(self, application: Application) -> int:
        return sum(1 for doc in application.documents.all() if doc.checked_at and doc.kind in REQUIRED_KINDS)

    def get_receipts_pending(self, application: Application) -> int:
        return sum(1 for receipt in application.receipts.all() if receipt.status == Receipt.Status.SUBMITTED)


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
    receipts = AdminReceiptSerializer(many=True)
    amount_due = serializers.SerializerMethodField()
    amount_confirmed = serializers.SerializerMethodField()

    class Meta(ApplicationSummarySerializer.Meta):
        fields = [
            *ApplicationSummarySerializer.Meta.fields,
            "location",
            "contact_phone",
            "directors",
            "documents",
            "history",
            "flags",
            "receipts",
            "amount_due",
            "amount_confirmed",
        ]

    def get_flags(self, application: Application) -> list[dict]:
        return application_flags(application)

    def to_representation(self, application: Application) -> dict:
        data = super().to_representation(application)
        matches = same_files(application)
        for doc in data["documents"]:
            doc["same_file_as"] = matches.get(("document", doc["id"]), [])
        for receipt in data["receipts"]:
            receipt["same_file_as"] = matches.get(("receipt", receipt["id"]), [])
        return data

    def get_amount_due(self, application: Application) -> int:
        return PaymentSettings.current().joining_total

    def get_amount_confirmed(self, application: Application) -> int:
        return amount_confirmed(application)
