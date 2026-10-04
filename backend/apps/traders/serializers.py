from rest_framework import serializers

from .models import Trader


class MemberProfileSerializer(serializers.ModelSerializer):
    """The signed-in member's own record (frontend `MemberProfile`)."""

    season = serializers.IntegerField(read_only=True)
    valid_until = serializers.DateField(source="membership_end", read_only=True)

    class Meta:
        model = Trader
        fields = ["member_id", "business_name", "status", "season", "valid_until", "location", "country", "join_date"]
        read_only_fields = fields


class TraderSerializer(serializers.ModelSerializer):
    """A row in the admin's list of registered traders (frontend `Trader`)."""

    phone = serializers.CharField(source="business_phone", read_only=True)

    class Meta:
        model = Trader
        fields = ["member_id", "business_name", "contact_person", "phone", "location", "status", "join_date"]
        read_only_fields = fields
