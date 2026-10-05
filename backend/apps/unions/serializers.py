from rest_framework import serializers

from .models import Union


class UnionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Union
        fields = [
            "id",
            "name",
            "full_name",
            "region",
            "location",
            "contact_person",
            "contact_phone",
            "contact_email",
            "website",
            "member_count",
            "description",
            "is_active",
        ]

    def validate_name(self, value: str) -> str:
        value = value.strip().upper()
        clash = Union.objects.filter(name__iexact=value)
        if self.instance:
            clash = clash.exclude(pk=self.instance.pk)
        if clash.exists():
            raise serializers.ValidationError("A union with this name already exists.")
        return value
