from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminRole, IsMember
from apps.traders.models import Trader

from .models import Claim
from .serializers import AdminClaimSerializer, ClaimActionSerializer, ClaimSerializer

# The claim lists have no paging in the UI yet, so they return every row, newest first
# (the member dashboard puts newly lodged claims on top).

claims_with_history = Claim.objects.select_related("trader").prefetch_related("events__author__trader_profile")


class ClaimListCreateView(generics.ListCreateAPIView):
    """GET: every claim with its history (admins). POST: lodge a claim (members)."""

    pagination_class = None
    queryset = claims_with_history

    def get_permissions(self):
        return [IsMember()] if self.request.method == "POST" else [IsAdminRole()]

    def get_serializer_class(self):
        return ClaimSerializer if self.request.method == "POST" else AdminClaimSerializer

    @transaction.atomic
    def perform_create(self, serializer):
        trader = Trader.objects.filter(user=self.request.user).first()
        if trader is None:
            raise PermissionDenied("Your account has no member profile. Please contact TCTA.")
        claim = serializer.save(trader=trader)
        claim.events.create(author=self.request.user, status_to=Claim.Status.SUBMITTED)


class ClaimActionView(APIView):
    """POST: an admin adds to a claim's history: a status change, a response to the member and/or a note."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, claim_id: str):
        claim = get_object_or_404(Claim.objects.select_for_update(), claim_id=claim_id)
        action = ClaimActionSerializer(data=request.data)
        action.is_valid(raise_exception=True)
        event = claim.record(request.user, **action.validated_data)
        if event is None:
            raise ValidationError({"detail": "Nothing to save. Change the status or write a response or note."})
        return Response(AdminClaimSerializer(claims_with_history.get(pk=claim.pk)).data, status=status.HTTP_201_CREATED)


class MyClaimListView(generics.ListAPIView):
    permission_classes = [IsMember]
    serializer_class = ClaimSerializer
    pagination_class = None

    def get_queryset(self):
        return claims_with_history.filter(trader__user=self.request.user)
