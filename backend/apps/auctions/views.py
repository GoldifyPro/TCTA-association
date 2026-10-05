from django.db import transaction
from django.http import FileResponse, Http404, HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole, IsMember
from apps.uploads import content_type_for

from . import imports
from .models import Auction, AuctionTimetable
from .serializers import AuctionSerializer, AuctionTimetableSerializer, ImportRowSerializer, UnionSalesSerializer

S = Auction.Status
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def _readers():
    return [(IsMember | IsAdminRole)()]


def _auctions():
    return Auction.objects.select_related("union")


class AuctionListView(generics.ListAPIView):
    """GET (members and admins): one of the dashboard's auction lists."""

    serializer_class = AuctionSerializer
    pagination_class = None
    scope = ""  # set per URL: upcoming, ongoing or completed

    def get_permissions(self):
        return _readers()

    def get_queryset(self):
        today = timezone.localdate()
        auctions = _auctions()
        if self.scope == "upcoming":
            return auctions.filter(status=S.SCHEDULED, date__gt=today)
        if self.scope == "ongoing":
            # Today's auctions, and earlier ones still waiting for their results.
            return auctions.filter(status=S.SCHEDULED, date__lte=today)
        return auctions.exclude(status=S.SCHEDULED).order_by("-date", "union__name")


class AuctionCreateView(generics.ListCreateAPIView):
    """GET (admins): every auction. POST (admins): schedule one (multipart when attaching a catalogue)."""

    permission_classes = [IsAdminRole]
    serializer_class = AuctionSerializer
    pagination_class = None

    def get_queryset(self):
        return _auctions().order_by("-date", "union__name")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AuctionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH (admins): edit an auction or enter its results. DELETE: only before it has results."""

    permission_classes = [IsAdminRole]
    serializer_class = AuctionSerializer
    http_method_names = ["get", "patch", "delete", "options"]

    def get_queryset(self):
        return _auctions()

    def perform_destroy(self, instance: Auction):
        if instance.status in (S.SOLD, S.UNSOLD):
            raise ValidationError("An auction with results cannot be deleted. Mark it cancelled instead.")
        instance.delete()


class AuctionCatalogueView(APIView):
    """GET (members and admins): the auction's sales catalogue."""

    def get_permissions(self):
        return _readers()

    def get(self, request, pk: int):
        auction = get_object_or_404(Auction, pk=pk)
        if not auction.catalogue:
            raise Http404
        name = auction.catalogue.name.rsplit("/", 1)[-1]
        return FileResponse(auction.catalogue.open("rb"), filename=name, content_type=content_type_for(name))


class UnionSalesView(generics.ListAPIView):
    """GET (members and admins): Quantity Sold, one row per sold auction, newest first."""

    serializer_class = UnionSalesSerializer
    pagination_class = None

    def get_permissions(self):
        return _readers()

    def get_queryset(self):
        return _auctions().filter(status=S.SOLD).order_by("-date", "union__name")


class AuctionTemplateView(APIView):
    """GET (admins): the Excel template for uploading a timetable."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        response = HttpResponse(imports.template(), content_type=XLSX)
        response["Content-Disposition"] = 'attachment; filename="TCTA auction timetable template.xlsx"'
        return response


class AuctionImportView(APIView):
    """POST (admins, multipart `file`): preview a timetable's rows; with `confirm=true`, also add the ready ones."""

    permission_classes = [IsAdminRole]

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload:
            raise ValidationError({"file": ["Choose an Excel or CSV file."]})
        rows = imports.read_rows(upload)
        created = 0
        if str(request.data.get("confirm", "")).lower() == "true":
            with transaction.atomic():
                created = imports.create_auctions(rows, request.user)
        return Response({"rows": ImportRowSerializer(rows, many=True).data, "created": created})


class AuctionTimetableListView(generics.ListCreateAPIView):
    """GET (members and admins): the original timetable documents. POST (admins, multipart): add one."""

    serializer_class = AuctionTimetableSerializer
    pagination_class = None
    queryset = AuctionTimetable.objects.select_related("union")

    def get_permissions(self):
        return [IsAdminRole()] if self.request.method == "POST" else _readers()

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)


class AuctionTimetableDetailView(generics.DestroyAPIView):
    """DELETE (admins): remove a timetable document."""

    permission_classes = [IsAdminRole]
    queryset = AuctionTimetable.objects.all()

    def perform_destroy(self, instance):
        instance.file.delete(save=False)
        instance.delete()


class AuctionTimetableFileView(APIView):
    """GET (members and admins): open a timetable document."""

    def get_permissions(self):
        return _readers()

    def get(self, request, pk: int):
        timetable = get_object_or_404(AuctionTimetable, pk=pk)
        name = timetable.file.name.rsplit("/", 1)[-1]
        return FileResponse(timetable.file.open("rb"), filename=name, content_type=content_type_for(name))
