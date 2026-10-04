import csv

from django.db import transaction
from django.http import FileResponse, HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken

from apps.accounts.permissions import IsAdminRole, IsMember
from apps.uploads import content_type_for

from .models import ApplicationDocument, MemberEvent, Trader
from .passwords import generate_temporary_password
from .serializers import MemberDetailSerializer, MemberProfileSerializer, TraderSerializer


class MyProfileView(generics.RetrieveAPIView):
    permission_classes = [IsMember]
    serializer_class = MemberProfileSerializer

    def get_object(self) -> Trader:
        return get_object_or_404(Trader, user=self.request.user)


class TraderListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = TraderSerializer
    queryset = Trader.objects.order_by("-join_date", "-member_id")
    # The admin table shows every trader and has no paging yet.
    pagination_class = None


class MemberDetailView(generics.RetrieveUpdateAPIView):
    """GET / PATCH one member (admins): details, status, valid until, last login, claims and history."""

    permission_classes = [IsAdminRole]
    serializer_class = MemberDetailSerializer
    queryset = Trader.objects.select_related("user").prefetch_related("events__author__trader_profile")
    lookup_field = "member_id"
    http_method_names = ["get", "patch", "options"]


class ResetPasswordView(APIView):
    """POST: give the member a new temporary password, shown once. Their open sessions are signed out."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, member_id: str):
        trader = get_object_or_404(Trader.objects.select_related("user"), member_id=member_id)
        user = trader.user
        password = generate_temporary_password()
        user.set_password(password)
        user.must_change_password = True
        user.save(update_fields=["password", "must_change_password", "updated_at"])
        for token in OutstandingToken.objects.filter(user=user):
            BlacklistedToken.objects.get_or_create(token=token)
        trader.events.create(author=request.user, field=MemberEvent.Field.PASSWORD)
        return Response({"temporary_password": password})


EXPORT_COLUMNS = [
    ("Member ID", lambda t: t.member_id),
    ("Business name", lambda t: t.business_name),
    ("Contact person", lambda t: t.contact_person),
    ("Phone", lambda t: t.business_phone),
    ("Email", lambda t: t.user.email),
    ("Location", lambda t: t.location),
    ("Region", lambda t: t.region),
    ("Country", lambda t: t.country),
    ("Status", lambda t: t.get_status_display()),
    ("Join date", lambda t: t.join_date.isoformat()),
    ("Valid until", lambda t: t.membership_end.isoformat()),
]


class MemberExportView(APIView):
    """GET: every member as a CSV file that opens in Excel."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        filename = f"tcta-members-{timezone.localdate().isoformat()}.csv"
        # The byte-order mark makes Excel read the file as UTF-8 (names with accents, etc.).
        response = HttpResponse("﻿", content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = f'attachment; filename="{filename}"'
        writer = csv.writer(response)
        writer.writerow([title for title, _ in EXPORT_COLUMNS])
        for trader in Trader.objects.select_related("user").order_by("member_id"):
            writer.writerow([_safe_cell(value(trader)) for _, value in EXPORT_COLUMNS])
        return response


def _safe_cell(value: str) -> str:
    # Stops Excel from running text that starts like a formula (CSV injection).
    return f"'{value}" if value[:1] in ("=", "+", "-", "@") else value


class MyDocumentsView(APIView):
    """GET: the documents from the member's membership application (frontend `MemberDocument[]`)."""

    permission_classes = [IsMember]

    def get(self, request):
        trader = get_object_or_404(Trader, user=request.user)
        application = getattr(trader, "application", None)
        uploaded = {doc.kind: doc for doc in application.documents.all()} if application else {}
        rows = []
        for kind in ApplicationDocument.Kind:
            doc = uploaded.get(kind)
            if doc is None and kind not in ApplicationDocument.REQUIRED:
                continue
            rows.append(
                {
                    "id": doc.id if doc else None,
                    "name": kind.label,
                    "file_name": doc.name if doc else "",
                    "status": "UPLOADED" if doc else "MISSING",
                }
            )
        return Response(rows)


class MyDocumentFileView(APIView):
    """GET: one of the member's own application documents."""

    permission_classes = [IsMember]

    def get(self, request, pk: int):
        document = get_object_or_404(ApplicationDocument, pk=pk, application__trader__user=request.user)
        return FileResponse(
            document.file.open("rb"), filename=document.name, content_type=content_type_for(document.name)
        )
