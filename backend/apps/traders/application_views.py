from django.db import transaction
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps import emails
from apps.accounts.permissions import IsAdminRole
from apps.payments.models import PaymentSettings, Receipt
from apps.uploads import content_type_for, file_problem

from .application_serializers import (
    ApplicationDetailSerializer,
    ApplicationStatusRequestSerializer,
    ApplicationStatusSerializer,
    ApplicationSubmitSerializer,
    ApplicationSummarySerializer,
    ReceiptSubmitSerializer,
)
from .applications import activate, activation_problem, approval_problem
from .models import Application, ApplicationDirector, ApplicationDocument, ApplicationEvent

# Multipart field -> document kind; matches the frontend's `doc_<key>` names.
DOCUMENT_FIELDS = {
    "doc_cert": ApplicationDocument.Kind.CERT,
    "doc_tin": ApplicationDocument.Kind.TIN,
    "doc_license": ApplicationDocument.Kind.LICENSE,
    "doc_dir_id": ApplicationDocument.Kind.DIRECTOR_ID,
    "doc_other": ApplicationDocument.Kind.OTHER,
}

applications_with_details = Application.objects.select_related("trader").prefetch_related(
    "directors",
    "documents__checked_by__trader_profile",
    "events__author__trader_profile",
    "receipts__reviewed_by__trader_profile",
)


class ApplicationListCreateView(generics.ListCreateAPIView):
    """POST: the public Registration form (no login, rate-limited). GET: every application (admins)."""

    pagination_class = None
    queryset = Application.objects.select_related("trader").prefetch_related("documents", "receipts")
    serializer_class = ApplicationSummarySerializer

    def get_authenticators(self):
        # The public form ignores any Authorization header, like the login endpoint.
        return [] if self.request.method == "POST" else super().get_authenticators()

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "POST" else [IsAdminRole()]

    def get_throttles(self):
        if self.request.method == "POST":
            self.throttle_scope = "applications"
            return [ScopedRateThrottle()]
        return super().get_throttles()

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        form = ApplicationSubmitSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        documents, photos = self._validated_files(request, len(form.validated_data["directors"]))

        directors = form.validated_data.pop("directors")
        application = form.save()
        for index, director in enumerate(directors):
            photo = photos.get(index)
            ApplicationDirector.objects.create(application=application, photo=photo or "", **director)
        for kind, upload in documents.items():
            application.documents.create(kind=kind, file=upload, name=upload.name[:255], size=upload.size)
        application.events.create(action=ApplicationEvent.Action.SUBMITTED)
        details = {"company": application.company_name, "number": application.application_id}
        emails.send(
            "application_received",
            application.contact_email,
            {**details, "status_link": emails.site_link("/application-status")},
        )
        emails.notify_tcta(
            "tcta_new_application", {**details, "email": application.contact_email, "phone": application.contact_phone}
        )
        return Response(ApplicationStatusSerializer(application).data, status=status.HTTP_201_CREATED)

    def _validated_files(self, request, director_count: int):
        errors = {}
        documents = {}
        for field, kind in DOCUMENT_FIELDS.items():
            upload = request.FILES.get(field)
            if upload is None:
                if kind in ApplicationDocument.REQUIRED:
                    errors[field] = [f"Upload the {kind.label}."]
            elif problem := file_problem(upload):
                errors[field] = [problem]
            else:
                documents[kind] = upload
        photos = {}
        for index in range(director_count):
            upload = request.FILES.get(f"director_photo_{index}")
            if upload is None:
                continue
            if problem := file_problem(upload, images_only=True):
                errors[f"director_photo_{index}"] = [problem]
            else:
                photos[index] = upload
        if errors:
            raise ValidationError(errors)
        return documents, photos


def _normalised(value: str) -> str:
    # TINs are written with or without dashes and spaces ("117-302-664", "117302664").
    return "".join(ch for ch in value.lower() if ch.isalnum())


class ApplicationStatusView(APIView):
    """POST {email, application_id | tin_number}: an applicant checks their application without logging in.

    Two things are required because either alone is guessable: numbers are sequential and company
    emails are public. With a TIN, the newest matching application is returned.
    """

    authentication_classes: list = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "application_status"

    def post(self, request):
        query = ApplicationStatusRequestSerializer(data=request.data)
        query.is_valid(raise_exception=True)
        data = query.validated_data
        candidates = Application.objects.filter(contact_email__iexact=data["email"].strip())  # newest first
        if number := data.get("application_id", "").strip():
            application = candidates.filter(application_id__iexact=number).first()
        else:
            tin = _normalised(data["tin_number"])
            application = next((a for a in candidates if _normalised(a.tin_number) == tin), None)
        if application is None:
            # One answer for "no such number" and "wrong email", so neither can be guessed.
            raise Http404("No application matches those details.")
        return Response(ApplicationStatusSerializer(application).data)


class ApplicationDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = ApplicationDetailSerializer
    queryset = applications_with_details
    lookup_field = "application_id"


def detail_response(application: Application, code: int = status.HTTP_200_OK) -> Response:
    return Response(ApplicationDetailSerializer(applications_with_details.get(pk=application.pk)).data, status=code)


class CheckDocumentView(APIView):
    """POST {checked: bool}: the reviewing admin marks a document as checked (or not)."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, application_id: str, document_id: int):
        document = get_object_or_404(
            ApplicationDocument.objects.select_related("application"),
            pk=document_id,
            application__application_id=application_id,
        )
        application = document.application
        if application.status != Application.Status.SUBMITTED:
            raise ValidationError({"detail": "Documents can only be checked while the application is being reviewed."})
        checked = bool(request.data.get("checked"))
        if checked != bool(document.checked_at):
            document.checked_at = timezone.now() if checked else None
            document.checked_by = request.user if checked else None
            document.save(update_fields=["checked_at", "checked_by"])
            action = ApplicationEvent.Action.DOCUMENT_CHECKED if checked else ApplicationEvent.Action.DOCUMENT_UNCHECKED
            application.events.create(author=request.user, action=action, note=document.get_kind_display())
        return detail_response(application)


class ApproveApplicationView(APIView):
    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, application_id: str):
        application = get_object_or_404(
            Application.objects.select_for_update().prefetch_related("documents"), application_id=application_id
        )
        if problem := approval_problem(application):
            raise ValidationError({"detail": problem})
        application.status = Application.Status.APPROVED
        application.decided_at = timezone.now()
        application.save(update_fields=["status", "decided_at"])
        application.events.create(author=request.user, action=ApplicationEvent.Action.APPROVED)
        emails.send(
            "application_approved",
            application.contact_email,
            {
                "company": application.company_name,
                "number": application.application_id,
                "amount_due": f"{PaymentSettings.current().joining_total:,}",
                "status_link": emails.site_link("/application-status"),
            },
        )
        return detail_response(application)


class RejectApplicationView(APIView):
    """POST {reason}: the applicant sees the reason when they check their status."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, application_id: str):
        application = get_object_or_404(Application.objects.select_for_update(), application_id=application_id)
        if application.status not in (Application.Status.SUBMITTED, Application.Status.APPROVED):
            raise ValidationError({"detail": "This application can no longer be rejected."})
        reason = str(request.data.get("reason", "")).strip()
        if not reason:
            raise ValidationError({"reason": ["Give a reason; the applicant will see it."]})
        application.status = Application.Status.REJECTED
        application.decided_at = timezone.now()
        application.rejection_reason = reason
        application.save(update_fields=["status", "decided_at", "rejection_reason"])
        application.events.create(author=request.user, action=ApplicationEvent.Action.REJECTED, note=reason)
        emails.send(
            "application_rejected",
            application.contact_email,
            {
                "company": application.company_name,
                "number": application.application_id,
                "reason": reason,
                "apply_link": emails.site_link("/register"),
                "contact_link": emails.site_link("/contact"),
            },
        )
        return detail_response(application)


class ReceiptSubmitView(APIView):
    """POST (multipart): an approved applicant uploads a payment receipt. No login: email + number identify them."""

    authentication_classes: list = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "receipts"

    @transaction.atomic
    def post(self, request):
        form = ReceiptSubmitSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        application = Application.objects.filter(
            application_id__iexact=data.pop("application_id").strip(), contact_email__iexact=data.pop("email").strip()
        ).first()
        if application is None:
            raise Http404("No application matches those details.")
        if application.status != Application.Status.APPROVED:
            raise ValidationError({"detail": "Receipts can only be uploaded once the application is approved."})
        upload = request.FILES.get("file")
        if upload is None:
            raise ValidationError({"file": ["Attach a photo or PDF of the receipt."]})
        if problem := file_problem(upload):
            raise ValidationError({"file": [problem]})
        receipt = application.receipts.create(file=upload, name=upload.name[:255], size=upload.size, **data)
        note = f"{receipt.get_method_display()} {receipt.reference}, TZS {receipt.amount:,}"
        application.events.create(action=ApplicationEvent.Action.RECEIPT_SUBMITTED, note=note)
        emails.notify_tcta("tcta_receipt", emails.receipt_details(receipt, application.company_name))
        return Response(ApplicationStatusSerializer(application).data, status=status.HTTP_201_CREATED)


class ReviewReceiptView(APIView):
    """POST .../receipts/<id>/confirm/ or .../reject/ {reason}: the admin checked the money arrived (or not)."""

    permission_classes = [IsAdminRole]
    decision = Receipt.Status.CONFIRMED

    @transaction.atomic
    def post(self, request, application_id: str, receipt_id: int):
        receipt = get_object_or_404(
            Receipt.objects.select_for_update().select_related("application"),
            pk=receipt_id,
            application__application_id=application_id,
        )
        application = receipt.application
        if receipt.status != Receipt.Status.SUBMITTED or application.status != Application.Status.APPROVED:
            raise ValidationError({"detail": "This receipt has already been dealt with."})
        reason = str(request.data.get("reason", "")).strip()
        if self.decision == Receipt.Status.REJECTED and not reason:
            raise ValidationError({"reason": ["Give a reason; the applicant will see it."]})
        receipt.status = self.decision
        receipt.reviewed_at = timezone.now()
        receipt.reviewed_by = request.user
        receipt.rejection_reason = reason
        receipt.save(update_fields=["status", "reviewed_at", "reviewed_by", "rejection_reason"])
        confirmed = self.decision == Receipt.Status.CONFIRMED
        action = ApplicationEvent.Action.RECEIPT_CONFIRMED if confirmed else ApplicationEvent.Action.RECEIPT_REJECTED
        note = f"{receipt.reference}, TZS {receipt.amount:,}" + ("" if confirmed else f": {reason}")
        application.events.create(author=request.user, action=action, note=note)
        if not confirmed:
            emails.send(
                "receipt_rejected",
                application.contact_email,
                {
                    "reference": receipt.reference,
                    "amount": f"{receipt.amount:,}",
                    "reason": reason,
                    "link": emails.site_link("/application-status"),
                },
            )
        return detail_response(application)


class ActivateApplicationView(APIView):
    """POST: the fees are paid, so the applicant becomes an Active member. The temporary password is shown once."""

    permission_classes = [IsAdminRole]

    def post(self, request, application_id: str):
        application = get_object_or_404(applications_with_details, application_id=application_id)
        if problem := activation_problem(application):
            raise ValidationError({"detail": problem})
        trader, password = activate(application, request.user)
        body = detail_response(application).data
        return Response({"application": body, "member_id": trader.member_id, "temporary_password": password})


class ApplicationFileView(APIView):
    """GET a document (`documents/<id>/`), a director's photo (`photos/<id>/`) or a receipt. Admins only."""

    permission_classes = [IsAdminRole]

    def get(self, request, kind: str, pk: int):
        if kind == "receipts":
            receipt = get_object_or_404(Receipt, pk=pk)
            return FileResponse(
                receipt.file.open("rb"), filename=receipt.name, content_type=content_type_for(receipt.name)
            )
        if kind == "documents":
            document = get_object_or_404(ApplicationDocument, pk=pk)
            file, name = document.file, document.name
        else:
            director = get_object_or_404(ApplicationDirector, pk=pk)
            if not director.photo:
                raise Http404
            file, name = director.photo, f"{director.full_name}{director.photo.name[director.photo.name.rfind('.') :]}"
        return FileResponse(file.open("rb"), filename=name, content_type=content_type_for(name))
