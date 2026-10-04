from rest_framework import serializers

from .models import Payment, PaymentSettings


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
