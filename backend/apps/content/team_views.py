from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole
from apps.uploads import content_type_for

from .models import TeamMember
from .serializers import TeamMemberSerializer, TeamMemberWriteSerializer
from .views import PublicView


class TeamListView(PublicView, generics.ListAPIView):
    """GET (anyone): the people shown on the Team page, in order."""

    serializer_class = TeamMemberSerializer
    pagination_class = None
    queryset = TeamMember.objects.filter(is_visible=True)


def photo_response(member: TeamMember) -> FileResponse:
    if not member.photo:
        raise Http404
    name = member.photo.name.rsplit("/", 1)[-1]
    response = FileResponse(member.photo.open("rb"), content_type=content_type_for(name))
    response["Cache-Control"] = "public, max-age=3600"  # the URL changes when the photo does
    return response


class TeamPhotoView(PublicView, APIView):
    """GET (anyone): the photo of someone shown on the Team page."""

    def get(self, request, pk: int):
        return photo_response(get_object_or_404(TeamMember, pk=pk, is_visible=True))


class TeamAdminListView(generics.ListCreateAPIView):
    """GET (admins): everyone, hidden ones too. POST: add someone (multipart with a photo)."""

    permission_classes = [IsAdminRole]
    serializer_class = TeamMemberWriteSerializer
    pagination_class = None
    queryset = TeamMember.objects.all()

    def perform_create(self, serializer):
        serializer.save(updated_by=self.request.user)


class TeamAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE (admins): edit, hide or remove someone."""

    permission_classes = [IsAdminRole]
    serializer_class = TeamMemberWriteSerializer
    queryset = TeamMember.objects.all()
    http_method_names = ["get", "patch", "delete", "options"]

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

    def perform_destroy(self, instance: TeamMember):
        instance.photo.delete(save=False)
        instance.delete()


class TeamAdminPhotoView(APIView):
    """GET (admins): anyone's photo, hidden people's too."""

    permission_classes = [IsAdminRole]

    def get(self, request, pk: int):
        return photo_response(get_object_or_404(TeamMember, pk=pk))
