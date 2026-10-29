from rest_framework import serializers

from .models import Certificate


class CertificateSerializer(serializers.ModelSerializer):
    """Frontend `Certificate`: what is printed on it and whether it is valid today."""

    member_id = serializers.CharField(source="trader.member_id")
    member_since = serializers.SerializerMethodField()
    valid_until = serializers.DateField(source="ends_on")
    valid = serializers.SerializerMethodField()
    invalid_reason = serializers.CharField()

    class Meta:
        model = Certificate
        fields = [
            "number",
            "kind",
            "business_name",
            "member_id",
            "member_since",
            "issued_on",
            "valid_until",
            "valid",
            "invalid_reason",
        ]
        read_only_fields = fields

    def get_member_since(self, certificate: Certificate):
        trader = certificate.trader
        return trader.approval_date or trader.join_date

    def get_valid(self, certificate: Certificate) -> bool:
        return not certificate.invalid_reason
