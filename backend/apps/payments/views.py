from rest_framework import generics
from rest_framework.permissions import AllowAny

from apps.accounts.permissions import IsAdminRole, IsMember

from .models import PaymentSettings
from .serializers import MemberPaymentSerializer, PaymentSettingsSerializer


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
    serializer_class = MemberPaymentSerializer
    pagination_class = None

    def get_queryset(self):
        return self.request.user.trader_profile.payments.all()
