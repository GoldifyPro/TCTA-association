from django.db import transaction
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps import emails
from apps.accounts.permissions import IsAdminRole, IsMember
from apps.traders.models import Trader
from apps.uploads import file_problem

from . import renewals
from .models import PaymentSettings, Receipt
from .serializers import (
    MemberPaymentSerializer,
    NewRenewalReceiptSerializer,
    PaymentSettingsSerializer,
    RenewalReceiptSerializer,
)


class PaymentSettingsView(generics.RetrieveUpdateAPIView):
    """GET (anyone): fees and where to pay, for the Payment page. PATCH (admins): edit them in Settings."""

    serializer_class = PaymentSettingsSerializer
    http_method_names = ["get", "patch", "options"]

    def get_authenticators(self):
        return [] if self.request.method == "GET" else super().get_authenticators()

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminRole()]

    def get_object(self) -> PaymentSettings:
        return PaymentSettings.current()

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


class MyPaymentsView(generics.ListAPIView):
    """GET: the signed-in member's confirmed payments."""

    permission_classes = [IsMember]
    allow_lapsed = True
    serializer_class = MemberPaymentSerializer
    pagination_class = None

    def get_queryset(self):
        return self.request.user.trader_profile.payments.all()


def renewal_status(trader: Trader) -> dict:
    """Frontend `RenewalStatus`: where the member's membership stands and their renewal receipts."""
    return {
        "member_id": trader.member_id,
        "state": trader.membership_state,
        "valid_until": trader.membership_end,
        "renewal_opens_on": trader.renewal_opens_on,
        "access_until": trader.access_until,
        "annual_fee": PaymentSettings.current().annual_fee,
        "renews_until": trader.renewed_until(timezone.localdate()),
        "can_upload": renewals.upload_problem(trader) is None,
        "receipts": RenewalReceiptSerializer(trader.renewal_receipts.order_by("-submitted_at", "-id"), many=True).data,
    }


class RenewalView(APIView):
    """GET (members): renewal status. POST (multipart `method`, `reference`, `amount`, `paid_on`, `file`): a receipt."""

    permission_classes = [IsMember]
    allow_lapsed = True
    throttle_scope = "receipts"

    def get_throttles(self):
        return [ScopedRateThrottle()] if self.request.method == "POST" else []

    def get(self, request):
        return Response(renewal_status(request.user.trader_profile))

    @transaction.atomic
    def post(self, request):
        trader = Trader.objects.select_for_update().get(user=request.user)
        if problem := renewals.upload_problem(trader):
            raise ValidationError({"detail": problem})
        form = NewRenewalReceiptSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        upload = request.FILES.get("file")
        if upload is None:
            raise ValidationError({"file": ["Attach a photo or PDF of the receipt."]})
        if problem := file_problem(upload):
            raise ValidationError({"file": [problem]})
        file_fields = {"file": upload, "name": upload.name[:255], "size": upload.size}
        receipt = Receipt.objects.create(trader=trader, **file_fields, **form.validated_data)
        payer = f"{trader.business_name} ({trader.member_id})"
        emails.notify_tcta("tcta_receipt", emails.receipt_details(receipt, payer, renewal=True))
        return Response(renewal_status(trader), status=status.HTTP_201_CREATED)
