import logging
import smtplib
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps import emails
from apps.accounts.permissions import IsAdminRole, IsMember
from apps.email_check import domain_problem
from apps.uploads import content_type_for

from .bulletin_draft import draft_bulletin
from .models import CatalogueProduct, ContactMessage, Event, MarketBulletin, NewsPost, ReplyTemplate, SiteSettings
from .serializers import (
    CatalogueProductSerializer,
    ContactMessageAdminSerializer,
    ContactMessageSerializer,
    ContactReplyWriteSerializer,
    EventSerializer,
    EventWriteSerializer,
    MarketBulletinSerializer,
    MarketBulletinWriteSerializer,
    MembersGroupSerializer,
    NewsPostSerializer,
    NewsPostWriteSerializer,
    ReplyTemplateSerializer,
    SiteSettingsSerializer,
)

logger = logging.getLogger(__name__)

PUBLISHED = NewsPost.Status.PUBLISHED


class PublicView:
    """Anyone, signed in or not; a stale token in the request is ignored."""

    authentication_classes = []
    permission_classes = [AllowAny]


class NewsListView(PublicView, generics.ListAPIView):
    """GET (anyone): published News & Updates, newest first."""

    serializer_class = NewsPostSerializer
    pagination_class = None
    queryset = NewsPost.objects.filter(status=PUBLISHED)


class NewsDetailView(PublicView, generics.RetrieveAPIView):
    """GET (anyone): one published post, for its article page."""

    serializer_class = NewsPostSerializer
    queryset = NewsPost.objects.filter(status=PUBLISHED)


class NewsFileView(PublicView, APIView):
    """GET (anyone): a published post's image or attachment."""

    field = ""  # set per URL

    def get(self, request, pk: int):
        post = get_object_or_404(NewsPost, pk=pk, status=PUBLISHED)
        file = getattr(post, self.field)
        if not file:
            raise Http404
        name = file.name.rsplit("/", 1)[-1]
        response = FileResponse(file.open("rb"), filename=name, content_type=content_type_for(name))
        if self.field == "image":
            response["Content-Disposition"] = "inline"
            response["Cache-Control"] = "public, max-age=3600"
        return response


class NewsAdminListView(generics.ListCreateAPIView):
    """GET (admins): every post, drafts too. POST: add one (multipart when attaching files)."""

    permission_classes = [IsAdminRole]
    serializer_class = NewsPostWriteSerializer
    pagination_class = None
    queryset = NewsPost.objects.all()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class NewsAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE (admins): edit, publish, unpublish or delete a post."""

    permission_classes = [IsAdminRole]
    serializer_class = NewsPostWriteSerializer
    queryset = NewsPost.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_destroy(self, instance: NewsPost):
        instance.image.delete(save=False)
        instance.attachment.delete(save=False)
        instance.delete()


class NewsAdminFileView(APIView):
    """GET (admins): a post's image or attachment, including drafts', to check before publishing."""

    permission_classes = [IsAdminRole]
    field = ""

    def get(self, request, pk: int):
        post = get_object_or_404(NewsPost, pk=pk)
        file = getattr(post, self.field)
        if not file:
            raise Http404
        name = file.name.rsplit("/", 1)[-1]
        return FileResponse(file.open("rb"), filename=name, content_type=content_type_for(name))


class EventListView(PublicView, generics.ListAPIView):
    """GET (anyone): published events (exhibitions included), by date."""

    serializer_class = EventSerializer
    pagination_class = None
    queryset = Event.objects.filter(status=PUBLISHED)


class EventImageView(PublicView, APIView):
    """GET (anyone): a published event's picture."""

    def get(self, request, pk: int):
        event = get_object_or_404(Event, pk=pk, status=PUBLISHED)
        if not event.image:
            raise Http404
        name = event.image.name.rsplit("/", 1)[-1]
        response = FileResponse(event.image.open("rb"), content_type=content_type_for(name))
        response["Cache-Control"] = "public, max-age=3600"
        return response


class EventAdminListView(generics.ListCreateAPIView):
    """GET (admins): every event, drafts too. POST: add one (multipart when adding a picture)."""

    permission_classes = [IsAdminRole]
    serializer_class = EventWriteSerializer
    pagination_class = None
    queryset = Event.objects.all()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class EventAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE (admins): edit, publish, unpublish or delete an event."""

    permission_classes = [IsAdminRole]
    serializer_class = EventWriteSerializer
    queryset = Event.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_destroy(self, instance: Event):
        instance.image.delete(save=False)
        instance.delete()


class BulletinListView(PublicView, generics.ListAPIView):
    """GET (anyone): published market bulletins, newest first."""

    serializer_class = MarketBulletinSerializer
    pagination_class = None
    queryset = MarketBulletin.objects.filter(status=PUBLISHED)


class BulletinPdfView(PublicView, APIView):
    """GET (anyone): a published bulletin's PDF."""

    def get(self, request, pk: int):
        bulletin = get_object_or_404(MarketBulletin, pk=pk, status=PUBLISHED)
        if not bulletin.pdf:
            raise Http404
        name = bulletin.pdf.name.rsplit("/", 1)[-1]
        response = FileResponse(bulletin.pdf.open("rb"), filename=name, content_type=content_type_for(name))
        response["Content-Disposition"] = f'inline; filename="{name}"'
        return response


class BulletinAdminListView(generics.ListCreateAPIView):
    """GET (admins): every bulletin, drafts too. POST: add one (multipart with the PDF)."""

    permission_classes = [IsAdminRole]
    serializer_class = MarketBulletinWriteSerializer
    pagination_class = None
    queryset = MarketBulletin.objects.all()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class BulletinAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE (admins): edit, publish, unpublish or delete a bulletin."""

    permission_classes = [IsAdminRole]
    serializer_class = MarketBulletinWriteSerializer
    queryset = MarketBulletin.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_destroy(self, instance: MarketBulletin):
        instance.pdf.delete(save=False)
        instance.delete()


class BulletinAdminPdfView(APIView):
    """GET (admins): any bulletin's PDF, drafts included."""

    permission_classes = [IsAdminRole]

    def get(self, request, pk: int):
        bulletin = get_object_or_404(MarketBulletin, pk=pk)
        if not bulletin.pdf:
            raise Http404
        name = bulletin.pdf.name.rsplit("/", 1)[-1]
        return FileResponse(bulletin.pdf.open("rb"), filename=name, content_type=content_type_for(name))


class BulletinDraftView(APIView):
    """GET (admins, optional ?season=2025/26): a draft bulletin worked out from the auction results."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        season = request.query_params.get("season") or None
        if season and not (len(season) == 7 and season[:4].isdigit() and season[4] == "/" and season[5:].isdigit()):
            season = None
        return Response(draft_bulletin(season))


class ContactView(PublicView, APIView):
    """POST (anyone, rate-limited): a message from the Contact page."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "contact"

    def post(self, request):
        form = ContactMessageSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        # A filled-in trap field means a robot: answer as if it worked, but keep nothing.
        if not form.validated_data.pop("website", ""):
            message = form.save()
            emails.notify_tcta(
                "tcta_contact",
                {
                    "name": message.name,
                    "email": message.email,
                    "phone": message.phone,
                    "subject": message.get_subject_display(),
                    "message": message.message,
                },
                reply_to=message.email,
            )
        return Response(status=201)


MESSAGES = ContactMessage.objects.select_related("handled_by", "deleted_by").prefetch_related("replies__sent_by")


class ContactAdminListView(generics.ListAPIView):
    """
    GET (admins): messages from the Contact page, newest first, deleted ones included (`deleted_at`).
    Messages deleted more than DELETED_MESSAGES_DAYS ago are removed for good first.
    """

    permission_classes = [IsAdminRole]
    serializer_class = ContactMessageAdminSerializer
    pagination_class = None
    queryset = MESSAGES

    def list(self, request, *args, **kwargs):
        cutoff = timezone.now() - timedelta(days=settings.DELETED_MESSAGES_DAYS)
        ContactMessage.objects.filter(deleted_at__lt=cutoff).delete()
        return super().list(request, *args, **kwargs)


class ContactAdminDetailView(generics.RetrieveUpdateAPIView):
    """
    PATCH (admins) `{handled, note, deleted}`: mark a message handled (or not), keep a note, move it to
    Deleted or back. Deleted messages can be restored for DELETED_MESSAGES_DAYS, then they are removed.
    """

    permission_classes = [IsAdminRole]
    serializer_class = ContactMessageAdminSerializer
    queryset = MESSAGES
    http_method_names = ["get", "patch", "options"]

    def perform_update(self, serializer):
        message = serializer.instance
        changes = {}
        handled = serializer.validated_data.get("handled", message.handled)
        if handled and not message.handled:
            changes.update(handled_by=self.request.user, handled_at=timezone.now())
        elif not handled:
            changes.update(handled_by=None, handled_at=None)
        deleted = serializer.validated_data.pop("deleted", message.deleted_at is not None)
        if deleted and message.deleted_at is None:
            changes.update(deleted_by=self.request.user, deleted_at=timezone.now())
        elif not deleted:
            changes.update(deleted_by=None, deleted_at=None)
        serializer.save(**changes)


class ContactReplyView(APIView):
    """
    POST (admins) `{body, replies_seen}`: emails the answer to the visitor from TCTA's address
    (DEFAULT_FROM_EMAIL), keeps it with the message and marks the message handled. Nothing is saved when
    the address can't receive email or the mail server refuses it (the reason is shown), or when another
    admin replied since this admin's screen showed `replies_seen` replies (409).
    """

    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        form = ContactReplyWriteSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        body = form.validated_data["body"]
        with transaction.atomic():
            # Locked while sending, so a second admin's reply waits and then sees the first one.
            message = get_object_or_404(ContactMessage.objects.select_for_update(), pk=pk)
            if message.deleted_at:
                raise serializers.ValidationError({"detail": "Restore this message before replying."})
            seen = form.validated_data.get("replies_seen")
            latest = message.replies.select_related("sent_by").last()
            if seen is not None and latest and message.replies.count() > seen:
                who = (latest.sent_by.get_full_name() or latest.sent_by.email) if latest.sent_by else "Another admin"
                at = timezone.localtime(latest.sent_at).strftime("%H:%M")
                return Response(
                    {"detail": f"{who} replied at {at} while you were writing. Read it first; your text is kept."},
                    status=409,
                )
            problem = domain_problem(message.email)
            if problem:
                raise serializers.ValidationError({"detail": f"Not sent. {problem}"})
            try:
                emails.send_now(
                    "contact_reply",
                    message.email,
                    {
                        "name": message.name,
                        "subject": message.get_subject_display(),
                        "reply": body,
                        "received_at": timezone.localtime(message.received_at).strftime("%d %b %Y, %H:%M"),
                        "quoted": "\n".join(f"> {line}" for line in message.message.splitlines()),
                    },
                )
            except smtplib.SMTPRecipientsRefused as error:
                reason = next(iter(error.recipients.values()), (0, b""))[1]
                reason = reason.decode(errors="replace") if isinstance(reason, bytes) else str(reason)
                raise serializers.ValidationError(
                    {"detail": f"Not sent. The mail server refused {message.email}: {reason}".strip()}
                ) from error
            except Exception:
                logger.exception("Could not send the reply to contact message %s", message.pk)
                return Response(
                    {"detail": "The email could not be sent. Check the email settings or try again later."},
                    status=502,
                )
            message.replies.create(body=body, sent_by=request.user)
            if not message.handled:
                message.handled, message.handled_by, message.handled_at = True, request.user, timezone.now()
                message.save(update_fields=["handled", "handled_by", "handled_at"])
        return Response(ContactMessageAdminSerializer(MESSAGES.get(pk=pk)).data, status=201)


class ReplyTemplateListView(generics.ListCreateAPIView):
    """GET/POST (admins): saved replies for Admin › Messages."""

    permission_classes = [IsAdminRole]
    serializer_class = ReplyTemplateSerializer
    pagination_class = None
    queryset = ReplyTemplate.objects.all()

    def perform_create(self, serializer):
        serializer.save(updated_by=self.request.user)


class ReplyTemplateDetailView(generics.RetrieveUpdateDestroyAPIView):
    """PATCH/DELETE (admins) a saved reply."""

    permission_classes = [IsAdminRole]
    serializer_class = ReplyTemplateSerializer
    queryset = ReplyTemplate.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class SiteSettingsView(generics.RetrieveUpdateAPIView):
    """GET (anyone): TCTA's name and contact details for the website. PATCH (admins): edit them in Settings."""

    serializer_class = SiteSettingsSerializer
    http_method_names = ["get", "patch", "options"]

    def get_authenticators(self):
        return [] if self.request.method == "GET" else super().get_authenticators()

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminRole()]

    def get_object(self) -> SiteSettings:
        return SiteSettings.current()

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class MembersGroupView(generics.RetrieveUpdateAPIView):
    """GET/PATCH (admins): the members' WhatsApp group link. Members get it in their profile (`/traders/me/`)."""

    serializer_class = MembersGroupSerializer
    permission_classes = [IsAdminRole]
    http_method_names = ["get", "patch", "options"]

    def get_object(self) -> SiteSettings:
        return SiteSettings.current()

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


def email_delivery() -> str:
    """How the system sends email: by SMTP, only into the server log (no mail server set up), or otherwise."""
    backend = settings.EMAIL_BACKEND
    if backend.endswith("smtp.EmailBackend"):
        return "SMTP"
    if backend.endswith("console.EmailBackend"):
        return "LOG"
    return "OTHER"


class EmailStatusView(APIView):
    """GET (admins): how email is set up. The mail server is configured in the server's settings, never here."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        smtp = email_delivery() == "SMTP"
        security = "SSL" if getattr(settings, "EMAIL_USE_SSL", False) else "TLS" if settings.EMAIL_USE_TLS else "NONE"
        return Response(
            {
                "delivery": email_delivery(),
                "host": settings.EMAIL_HOST if smtp else "",
                "port": settings.EMAIL_PORT if smtp else None,
                "security": security if smtp else "",
                "username": settings.EMAIL_HOST_USER if smtp else "",
                "from_email": settings.DEFAULT_FROM_EMAIL,
                "notify_emails": list(settings.TCTA_NOTIFY_EMAILS),
                "links_to": settings.FRONTEND_URL,
            }
        )


class EmailTestView(APIView):
    """POST (admins): sends a test email to the signed-in admin, reporting why it failed if it did."""

    permission_classes = [IsAdminRole]

    def post(self, request):
        user = request.user
        server = f"{settings.EMAIL_HOST}:{settings.EMAIL_PORT}"
        try:
            emails.send_now(
                "email_test",
                user.email,
                {
                    "name": user.get_full_name() or user.email,
                    "sent_at": timezone.localtime().strftime("%d %b %Y, %H:%M"),
                    "delivery": email_delivery(),
                },
            )
        except smtplib.SMTPAuthenticationError:
            problem = "The mail server refused the username or password (EMAIL_HOST_USER / EMAIL_HOST_PASSWORD)."
        except smtplib.SMTPRecipientsRefused as error:
            reason = next(iter(error.recipients.values()), (0, b""))[1]
            reason = reason.decode(errors="replace") if isinstance(reason, bytes) else str(reason)
            problem = f"The mail server refused {user.email}: {reason}".strip()
        except smtplib.SMTPException as error:
            problem = f"The mail server {server} answered: {error}"
        except OSError as error:
            problem = f"Could not reach the mail server {server} ({error})."
        except Exception:
            logger.exception("Could not send the test email")
            problem = "The email could not be sent. See the server log for details."
        else:
            if email_delivery() == "LOG":
                detail = "No mail server is set up, so the test email was only written to the server log."
            else:
                detail = f"Test email sent to {user.email}. If it isn't in the inbox within a few minutes, check spam."
            return Response({"detail": detail, "sent_to": user.email})
        logger.warning("Test email failed: %s", problem)
        return Response({"detail": f"Not sent. {problem}"}, status=502)


class CatalogueListView(generics.ListCreateAPIView):
    """GET (members and admins): the Sales Catalogue. POST (admins): add a product."""

    serializer_class = CatalogueProductSerializer
    queryset = CatalogueProduct.objects.all()
    pagination_class = None

    def get_permissions(self):
        return [IsAdminRole()] if self.request.method == "POST" else [(IsMember | IsAdminRole)()]

    def perform_create(self, serializer):
        serializer.save(updated_by=self.request.user)


class CatalogueDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE (admins): one product."""

    permission_classes = [IsAdminRole]
    serializer_class = CatalogueProductSerializer
    queryset = CatalogueProduct.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)
