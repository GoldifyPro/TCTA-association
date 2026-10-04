from rest_framework import serializers

from apps.accounts.models import User

from .models import Claim, ClaimEvent


class ClaimResponseSerializer(serializers.ModelSerializer):
    """A message TCTA sent the member about their claim."""

    message = serializers.CharField(source="response")
    sent_at = serializers.DateTimeField(source="created_at")

    class Meta:
        model = ClaimEvent
        fields = ["message", "sent_at"]


class ClaimEventSerializer(serializers.ModelSerializer):
    """One history entry, as admins see it."""

    at = serializers.DateTimeField(source="created_at")
    author = serializers.CharField(source="author.display_name")
    by_member = serializers.SerializerMethodField()
    status_from = serializers.SerializerMethodField()
    status_to = serializers.SerializerMethodField()

    class Meta:
        model = ClaimEvent
        fields = ["id", "at", "author", "by_member", "status_from", "status_to", "response", "note"]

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
    responses = serializers.SerializerMethodField()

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
            "responses",
            "submitted_at",
        ]
        read_only_fields = ["status", "submitted_at"]
        extra_kwargs = {"details": {"required": False}}

    def get_responses(self, claim: Claim) -> list[dict]:
        # Filtered in Python so a prefetched `events` list is reused.
        sent = [event for event in claim.events.all() if event.response]
        return ClaimResponseSerializer(sent, many=True).data


class AdminClaimSerializer(ClaimSerializer):
    """Frontend `AdminClaim`: the member's view plus the full history."""

    history = ClaimEventSerializer(source="events", many=True, read_only=True)

    class Meta(ClaimSerializer.Meta):
        fields = [*ClaimSerializer.Meta.fields, "history"]


class ClaimActionSerializer(serializers.Serializer):
    """Body of `POST /claims/<id>/history/`: any of a new status, a response to the member, an internal note."""

    status = serializers.ChoiceField(choices=Claim.Status.choices, required=False)
    response = serializers.CharField(required=False, allow_blank=True)
    note = serializers.CharField(required=False, allow_blank=True)
