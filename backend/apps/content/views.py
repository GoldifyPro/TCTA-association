from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps import emails
from apps.accounts.permissions import IsAdminRole
from apps.uploads import content_type_for

from .bulletin_draft import draft_bulletin
from .models import ContactMessage, Event, MarketBulletin, NewsPost
from .serializers import (
    ContactMessageAdminSerializer,
    ContactMessageSerializer,
    EventSerializer,
    EventWriteSerializer,
    MarketBulletinSerializer,
    MarketBulletinWriteSerializer,
    NewsPostSerializer,
    NewsPostWriteSerializer,
)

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


class ContactAdminListView(generics.ListAPIView):
    """GET (admins): messages from the Contact page, newest first."""

    permission_classes = [IsAdminRole]
    serializer_class = ContactMessageAdminSerializer
    pagination_class = None
    queryset = ContactMessage.objects.select_related("handled_by")


class ContactAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """PATCH (admins) `{handled, note}`: mark a message handled (or not) and keep a note. DELETE: remove it."""

    permission_classes = [IsAdminRole]
    serializer_class = ContactMessageAdminSerializer
    queryset = ContactMessage.objects.select_related("handled_by")
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_update(self, serializer):
        message = serializer.instance
        handled = serializer.validated_data.get("handled", message.handled)
        if handled and not message.handled:
            serializer.save(handled_by=self.request.user, handled_at=timezone.now())
        elif not handled:
            serializer.save(handled_by=None, handled_at=None)
        else:
            serializer.save()
