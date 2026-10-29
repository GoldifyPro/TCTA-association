from django.db import transaction
from rest_framework import serializers

from apps.accounts.models import User
from apps.certificates.serializers import CertificateSerializer
from apps.content.models import SiteSettings
from apps.payments.serializers import AdminRenewalReceiptSerializer

from .models import MemberEvent, Trader
from .status_emails import announce_status_change

# Statuses that need a reason, which is emailed to the member ("blocking this member").
REASON_NEEDED = {"BLOCKED": "blocking", "SUSPENDED": "suspending"}


class MemberProfileSerializer(serializers.ModelSerializer):
    """The signed-in member's own record (frontend `MemberProfile`)."""

    season = serializers.IntegerField(read_only=True)
    valid_until = serializers.DateField(source="membership_end", read_only=True)
    membership_state = serializers.CharField(read_only=True)
    renewal_opens_on = serializers.DateField(read_only=True)
    access_until = serializers.DateField(read_only=True)
    whatsapp_group_link = serializers.SerializerMethodField()

    class Meta:
        model = Trader
        fields = [
            "member_id",
            "business_name",
            "status",
            "season",
            "valid_until",
            "membership_state",
            "renewal_opens_on",
            "access_until",
            "location",
            "country",
            "join_date",
            "whatsapp_group_link",
        ]
        read_only_fields = fields

    def get_whatsapp_group_link(self, trader: Trader) -> str | None:
        """The members' group invite, for paid-up members only (not once the membership has lapsed)."""
        if trader.status != "ACTIVE" or trader.membership_state == "LAPSED":
            return None
        return SiteSettings.current().members_group_link or None


class TraderSerializer(serializers.ModelSerializer):
    """A row in the admin's list of registered traders (frontend `Trader`)."""

    phone = serializers.CharField(source="business_phone", read_only=True)
    valid_until = serializers.DateField(source="membership_end", read_only=True)
    membership_state = serializers.CharField(read_only=True)
    # Annotated by the view: a renewal receipt is waiting for an admin.
    renewal_pending = serializers.BooleanField(read_only=True, default=False)

    class Meta:
        model = Trader
        fields = [
            "member_id",
            "business_name",
            "contact_person",
            "phone",
            "location",
            "status",
            "join_date",
            "valid_until",
            "membership_state",
            "renewal_pending",
        ]
        read_only_fields = fields


class MemberEventSerializer(serializers.ModelSerializer):
    at = serializers.DateTimeField(source="created_at")
    author = serializers.CharField(source="author.display_name")

    class Meta:
        model = MemberEvent
        fields = ["at", "author", "field", "old_value", "new_value", "reason", "note"]


class MemberDetailSerializer(serializers.ModelSerializer):
    """Frontend `MemberDetail`: everything the admin's member modal shows and edits.

    Saving records status and validity changes in the member's history (see `save_with_history`).
    """

    phone = serializers.CharField(source="business_phone", max_length=20)
    email = serializers.EmailField(source="user.email")
    address = serializers.CharField(source="business_address", allow_blank=True, required=False)
    valid_until = serializers.DateField(source="membership_end")
    last_login = serializers.DateTimeField(source="user.last_login", read_only=True)
    claims = serializers.SerializerMethodField()
    history = MemberEventSerializer(source="events", many=True, read_only=True)
    membership_state = serializers.CharField(read_only=True)
    renewal_receipts = serializers.SerializerMethodField()
    certificates = serializers.SerializerMethodField()
    # Blocking or suspending: the reason is emailed to the member; the note stays with TCTA.
    status_reason = serializers.CharField(write_only=True, required=False, allow_blank=True)
    status_note = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Trader
        fields = [
            "member_id",
            "business_name",
            "contact_person",
            "phone",
            "email",
            "address",
            "location",
            "region",
            "country",
            "status",
            "valid_until",
            "join_date",
            "approval_date",
            "last_login",
            "claims",
            "history",
            "membership_state",
            "renewal_receipts",
            "certificates",
            "status_reason",
            "status_note",
        ]
        read_only_fields = ["member_id", "join_date", "approval_date"]

    def get_renewal_receipts(self, trader: Trader) -> list:
        receipts = trader.renewal_receipts.select_related("reviewed_by__trader_profile", "payment")
        return AdminRenewalReceiptSerializer(receipts.order_by("-submitted_at", "-id"), many=True).data

    def get_certificates(self, trader: Trader) -> list:
        return CertificateSerializer(trader.certificates.select_related("trader"), many=True).data

    def get_claims(self, trader: Trader) -> dict:
        claims = trader.claims.all()
        return {"total": claims.count(), "open": claims.exclude(status="RESOLVED").count()}

    def validate_email(self, value: str) -> str:
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exclude(pk=self.instance.user_id).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate(self, data: dict) -> dict:
        current = self.instance.status
        new = data.get("status", current)
        # Blocking is final from the dashboard; only IT can reverse a mistake in Django admin.
        if current == "BLOCKED" and new != "BLOCKED":
            raise serializers.ValidationError(
                {
                    "status": [
                        "A blocked member cannot be reinstated from the dashboard. "
                        "If this was a mistake, ask IT to change it in Django admin."
                    ]
                }
            )
        if new in REASON_NEEDED and new != current and not data.get("status_reason", "").strip():
            raise serializers.ValidationError(
                {"status_reason": [f"Give the reason for {REASON_NEEDED[new]} this member; it is emailed to them."]}
            )
        return data

    @transaction.atomic
    def update(self, trader: Trader, validated_data: dict) -> Trader:
        author = self.context["request"].user
        reason = validated_data.pop("status_reason", "").strip()
        note = validated_data.pop("status_note", "").strip()
        changes = []
        old_status = trader.status
        new_status = validated_data.get("status", old_status)
        if new_status != old_status:
            if new_status not in REASON_NEEDED:
                reason = ""
            changes.append((MemberEvent.Field.STATUS, old_status, new_status, reason, note))
        new_end = validated_data.pop("membership_end", None)
        if new_end and new_end != trader.membership_end:
            changes.append(
                (MemberEvent.Field.VALID_UNTIL, trader.membership_end.isoformat(), new_end.isoformat(), "", "")
            )
            trader.valid_until = new_end

        user_data = validated_data.pop("user", {})
        if "email" in user_data and user_data["email"] != trader.user.email:
            trader.user.email = user_data["email"]
            trader.user.save(update_fields=["email", "updated_at"])

        for field, value in validated_data.items():
            setattr(trader, field, value)
        trader.save()
        for field, old, new, why, internal in changes:
            trader.events.create(author=author, field=field, old_value=old, new_value=new, reason=why, note=internal)
        if new_status != old_status:
            announce_status_change(trader, old_status, new_status, reason, author.display_name)
        return trader
