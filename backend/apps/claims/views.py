from django.db import transaction
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps import emails
from apps.accounts.models import User
from apps.accounts.permissions import IsAdminRole, IsMember
from apps.traders.models import Trader
from apps.uploads import content_type_for, validated_files

from .models import Claim, ClaimAttachment
from .serializers import AdminClaimSerializer, ClaimActionSerializer, ClaimReplySerializer, ClaimSerializer

# The claim lists have no paging in the UI yet, so they return every row, newest first
# (the member dashboard puts newly lodged claims on top).

claims_with_history = Claim.objects.select_related("trader").prefetch_related(
    "events__author__trader_profile", "events__attachments"
)


def notify_claim(claim: Claim, message: str, *, new: bool = False) -> None:
    emails.notify_tcta(
        "tcta_claim",
        {
            "new": new,
            "claim_id": claim.claim_id,
            "member": claim.trader.business_name,
            "kind": claim.get_type_display(),
            "message": message,
        },
    )


class ClaimListCreateView(generics.ListCreateAPIView):
    """GET: every claim with its history (admins). POST: lodge a claim, optionally with `files` (members)."""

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
        files = validated_files(self.request)
        claim = serializer.save(trader=trader)
        lodged = claim.events.create(author=self.request.user, status_to=Claim.Status.SUBMITTED)
        lodged.attach(files)
        notify_claim(claim, claim.description, new=True)


class ClaimActionView(APIView):
    """POST: an admin adds to a claim's history: a status change, a message to the member and/or a note."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, claim_id: str):
        claim = get_object_or_404(Claim.objects.select_for_update(), claim_id=claim_id)
        action = ClaimActionSerializer(data=request.data)
        action.is_valid(raise_exception=True)
        event = claim.record(request.user, **action.validated_data)
        if event is None:
            raise ValidationError({"detail": "Nothing to save. Change the status or write a response or note."})
        # The member hears about what they can see: a response or a new status, not an internal note.
        if event.message or event.status_to:
            emails.send(
                "claim_update",
                claim.trader.user.email,
                {
                    "name": claim.trader.business_name,
                    "claim_id": claim.claim_id,
                    "kind": claim.get_type_display(),
                    "message": event.message,
                    "status": event.get_status_to_display() if event.status_to else "",
                    "link": emails.site_link("/dashboard"),
                },
            )
        return Response(AdminClaimSerializer(claims_with_history.get(pk=claim.pk)).data, status=status.HTTP_201_CREATED)


class ClaimReplyView(APIView):
    """POST (multipart): the member replies on their own claim with a message and/or `files`."""

    permission_classes = [IsMember]

    @transaction.atomic
    def post(self, request, claim_id: str):
        claim = get_object_or_404(Claim.objects.select_for_update(), claim_id=claim_id, trader__user=request.user)
        reply = ClaimReplySerializer(data=request.data)
        reply.is_valid(raise_exception=True)
        files = validated_files(request)
        if claim.record(request.user, message=reply.validated_data.get("message", ""), files=files) is None:
            raise ValidationError({"detail": "Write a message or attach a file."})
        notify_claim(claim, reply.validated_data.get("message", ""))
        return Response(ClaimSerializer(claims_with_history.get(pk=claim.pk)).data, status=status.HTTP_201_CREATED)


class MyClaimListView(generics.ListAPIView):
    permission_classes = [IsMember]
    serializer_class = ClaimSerializer
    pagination_class = None

    def get_queryset(self):
        return claims_with_history.filter(trader__user=self.request.user)


class MyClaimsSeenView(APIView):
    """POST: the member opened My Claims, so TCTA's responses so far are no longer new."""

    permission_classes = [IsMember]

    def post(self, request):
        Claim.objects.filter(trader__user=request.user).update(member_seen_at=timezone.now())
        return Response(status=status.HTTP_204_NO_CONTENT)


class ClaimAttachmentView(APIView):
    """GET: download an attachment. Admins may open any; a member only those on their own claims."""

    def get(self, request, pk: int):
        attachments = ClaimAttachment.objects.select_related("event__claim__trader")
        if request.user.role != User.Role.ADMIN:
            attachments = attachments.filter(event__claim__trader__user=request.user)
        attachment = get_object_or_404(attachments, pk=pk)
        return FileResponse(
            attachment.file.open("rb"), filename=attachment.name, content_type=content_type_for(attachment.name)
        )
