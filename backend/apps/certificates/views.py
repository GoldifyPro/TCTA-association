from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle

from apps.accounts.permissions import IsMember

from .issue import ensure_certificates
from .models import Certificate
from .serializers import CertificateSerializer


class MyCertificatesView(generics.ListAPIView):
    """GET (members): their certificates, newest first. Anything they are owed is issued first."""

    serializer_class = CertificateSerializer
    permission_classes = [IsMember]
    pagination_class = None

    def get_queryset(self):
        trader = self.request.user.trader_profile
        ensure_certificates(trader)
        return trader.certificates.select_related("trader")


class VerifyCertificateView(generics.RetrieveAPIView):
    """GET (anyone): the public check behind the Verify page and the QR code. Rate-limited per address so
    numbers can't be guessed in bulk."""

    serializer_class = CertificateSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "certificate_verify"

    def get_object(self) -> Certificate:
        number = self.kwargs["number"].strip().upper()
        return get_object_or_404(Certificate.objects.select_related("trader"), number=number)
