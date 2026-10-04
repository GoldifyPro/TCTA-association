from rest_framework import serializers

from apps.accounts.models import User

from .models import Claim, ClaimAttachment, ClaimEvent


class ClaimAttachmentSerializer(serializers.ModelSerializer):
    """A file's details; the file itself is downloaded from `/claims/attachments/<id>/`."""

    class Meta:
        model = ClaimAttachment
        fields = ["id", "name", "size"]


class ClaimMessageSerializer(serializers.ModelSerializer):
    """One message in the conversation the member sees: TCTA's response or the member's own reply."""

    sent_at = serializers.DateTimeField(source="created_at")
    from_member = serializers.SerializerMethodField()
    attachments = ClaimAttachmentSerializer(many=True)

    class Meta:
        model = ClaimEvent
        fields = ["message", "sent_at", "from_member", "attachments"]

    def get_from_member(self, event: ClaimEvent) -> bool:
        return event.author.role == User.Role.MEMBER


class ClaimEventSerializer(serializers.ModelSerializer):
    """One history entry, as admins see it."""

    at = serializers.DateTimeField(source="created_at")
    author = serializers.CharField(source="author.display_name")
    by_member = serializers.SerializerMethodField()
    status_from = serializers.SerializerMethodField()
    status_to = serializers.SerializerMethodField()
    attachments = ClaimAttachmentSerializer(many=True)

    class Meta:
        model = ClaimEvent
        fields = ["id", "at", "author", "by_member", "status_from", "status_to", "message", "note", "attachments"]

    def get_by_member(self, event: ClaimEvent) -> bool:
        return event.author.role == User.Role.MEMBER

    def get_status_from(self, event: ClaimEvent) -> str | None:
        return event.status_from or None

    def get_status_to(self, event: ClaimEvent) -> str | None:
        return event.status_to or None


class ClaimSerializer(serializers.ModelSerializer):
    """Frontend `Claim`: what the member sees. Members may only set `type`, `description` and `details`."""

    id = serializers.CharField(source="claim_id", read_only=True)
    member_id = serializers.CharField(source="trader.member_id", read_only=True)
    member_name = serializers.CharField(source="trader.business_name", read_only=True)
    attachments = serializers.SerializerMethodField()
    messages = serializers.SerializerMethodField()
    has_new_response = serializers.BooleanField(read_only=True)

    class Meta:
        model = Claim
        fields = [
            "id",
            "member_id",
            "member_name",
            "type",
            "status",
            "description",
            "details",
            "attachments",
            "messages",
            "has_new_response",
            "submitted_at",
        ]
        read_only_fields = ["status", "submitted_at"]
        extra_kwargs = {"details": {"required": False}}

    # Both filter in Python so a prefetched `events` list is reused.

    def get_attachments(self, claim: Claim) -> list[dict]:
        """The evidence uploaded when the claim was lodged."""
        events = list(claim.events.all())
        return ClaimAttachmentSerializer(events[0].attachments.all(), many=True).data if events else []

    def get_messages(self, claim: Claim) -> list[dict]:
        replies = [
            event for event in list(claim.events.all())[1:] if event.message or event.author.role == User.Role.MEMBER
        ]
        return ClaimMessageSerializer(replies, many=True).data


class AdminClaimSerializer(ClaimSerializer):
    """Frontend `AdminClaim`: the member's view plus the full history."""

    history = ClaimEventSerializer(source="events", many=True, read_only=True)

    class Meta(ClaimSerializer.Meta):
        fields = [*(f for f in ClaimSerializer.Meta.fields if f != "has_new_response"), "history"]


class ClaimActionSerializer(serializers.Serializer):
    """Body of `POST /claims/<id>/history/`: any of a new status, a message to the member, an internal note."""

    status = serializers.ChoiceField(choices=Claim.Status.choices, required=False)
    message = serializers.CharField(required=False, allow_blank=True)
    note = serializers.CharField(required=False, allow_blank=True)


class ClaimReplySerializer(serializers.Serializer):
    """Body of `POST /claims/<id>/replies/` (multipart): the member's message and/or `files`."""

    message = serializers.CharField(required=False, allow_blank=True)
