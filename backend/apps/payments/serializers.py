from django.utils import timezone
from rest_framework import serializers

from .models import Payment, PaymentSettings, Receipt


class PaymentSettingsSerializer(serializers.ModelSerializer):
    """Frontend `PaymentInstructions`: fees and where to pay. Public read, admin edit."""

    joining_total = serializers.IntegerField(read_only=True)

    class Meta:
        model = PaymentSettings
        fields = [
            "registration_fee",
            "annual_fee",
            "joining_total",
            "bank_name",
            "account_name",
            "account_number",
            "branch",
            "mobile_money",
            "instructions",
        ]


class MemberPaymentSerializer(serializers.ModelSerializer):
    """Frontend `Payment` (member › Payments)."""

    amount_tzs = serializers.IntegerField(source="amount")
    status = serializers.SerializerMethodField()
    paid_at = serializers.DateField(source="paid_on")

    class Meta:
        model = Payment
        fields = ["reference", "type", "amount_tzs", "status", "paid_at"]

    def get_status(self, payment: Payment) -> str:
        return "SUCCESS"  # only confirmed payments are recorded


class RenewalReceiptSerializer(serializers.ModelSerializer):
    """A renewal receipt as the member sees it (frontend `RenewalReceipt`)."""

    class Meta:
        model = Receipt
        fields = ["id", "method", "reference", "amount", "paid_on", "status", "rejection_reason", "submitted_at"]
        read_only_fields = fields


class AdminRenewalReceiptSerializer(RenewalReceiptSerializer):
    """…and as an admin sees it on the member's page (frontend `AdminRenewalReceipt`; file at the receipts URL)."""

    reviewed_by = serializers.CharField(source="reviewed_by.display_name", default=None)
    duplicate_reference = serializers.BooleanField(read_only=True)
    valid_until = serializers.DateField(source="payment.valid_until", default=None)

    class Meta(RenewalReceiptSerializer.Meta):
        fields = [
            *RenewalReceiptSerializer.Meta.fields,
            "name",
            "size",
            "reviewed_by",
            "reviewed_at",
            "duplicate_reference",
            "valid_until",
        ]
        read_only_fields = fields


class NewRenewalReceiptSerializer(serializers.ModelSerializer):
    """What a member (or an admin recording an office payment) sends; the file comes separately."""

    class Meta:
        model = Receipt
        fields = ["method", "reference", "amount", "paid_on"]

    def validate_reference(self, value: str) -> str:
        return value.strip()

    def validate_amount(self, value: int) -> int:
        if value <= 0:
            raise serializers.ValidationError("Enter the amount paid.")
        return value

    def validate_paid_on(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("The payment date cannot be in the future.")
        return value
