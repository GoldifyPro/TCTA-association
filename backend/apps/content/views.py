from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.uploads import content_type_for

from .models import Event, NewsPost
from .serializers import EventSerializer, EventWriteSerializer, NewsPostSerializer, NewsPostWriteSerializer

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
