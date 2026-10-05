import re

from rest_framework import serializers

from apps.unions.models import Union
from apps.uploads import file_problem

from .models import Auction, AuctionTimetable, results_problem

RESULT_FIELDS = ("sold_tonnes", "highest_price", "lowest_price", "average_price")


def tonnes(**kwargs):
    return serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=0, coerce_to_string=False, allow_null=True, required=False, **kwargs
    )


class AuctionSerializer(serializers.ModelSerializer):
    union = serializers.PrimaryKeyRelatedField(queryset=Union.objects.all())
    union_name = serializers.CharField(source="union.name", read_only=True)
    display_id = serializers.CharField(read_only=True)
    season = serializers.CharField(read_only=True)
    offered_tonnes = tonnes()
    sold_tonnes = tonnes()
    remaining_tonnes = serializers.DecimalField(
        max_digits=10, decimal_places=3, coerce_to_string=False, read_only=True, allow_null=True
    )
    total_value = serializers.IntegerField(read_only=True, allow_null=True)
    catalogue = serializers.FileField(write_only=True, required=False, allow_null=True)
    has_catalogue = serializers.SerializerMethodField()

    class Meta:
        model = Auction
        fields = [
            "id",
            "union",
            "union_name",
            "number",
            "reference",
            "display_id",
            "date",
            "season",
            "venue",
            "offered_tonnes",
            "catalogue",
            "has_catalogue",
            "status",
            "sold_tonnes",
            "highest_price",
            "lowest_price",
            "average_price",
            "total_value",
            "remaining_tonnes",
            "notes",
        ]

    def get_has_catalogue(self, auction: Auction) -> bool:
        return bool(auction.catalogue)

    def validate_catalogue(self, upload):
        if upload and (problem := file_problem(upload)):
            raise serializers.ValidationError(problem)
        return upload

    def validate(self, attrs):
        def value(field):
            return attrs[field] if field in attrs else getattr(self.instance, field, None)

        status = value("status") or Auction.Status.SCHEDULED
        problem = results_problem(
            status,
            value("date"),
            sold=value("sold_tonnes"),
            highest=value("highest_price"),
            lowest=value("lowest_price"),
            average=value("average_price"),
            offered=value("offered_tonnes"),
        )
        if problem:
            raise serializers.ValidationError(problem)
        if status == Auction.Status.UNSOLD:
            # Nothing sold; the prices offered (and refused) may still be recorded.
            attrs["sold_tonnes"] = None
        elif status != Auction.Status.SOLD:
            for field in RESULT_FIELDS:
                attrs[field] = None
        return attrs


class UnionSalesSerializer(serializers.ModelSerializer):
    """A sold auction, as a row of the Quantity Sold table."""

    union_name = serializers.CharField(source="union.name")
    volume_tonnes = serializers.SerializerMethodField()
    price_per_kg = serializers.IntegerField(source="average_price")
    sold_tonnes = serializers.DecimalField(max_digits=10, decimal_places=3, coerce_to_string=False)
    total_value_tzs = serializers.IntegerField(source="total_value")
    remaining_tonnes = serializers.DecimalField(
        max_digits=10, decimal_places=3, coerce_to_string=False, allow_null=True
    )
    sale_date = serializers.DateField(source="date")

    class Meta:
        model = Auction
        fields = [
            "id",
            "union_name",
            "volume_tonnes",
            "price_per_kg",
            "sold_tonnes",
            "total_value_tzs",
            "remaining_tonnes",
            "sale_date",
        ]

    def get_volume_tonnes(self, auction: Auction) -> float:
        # Tonnes offered, or what was sold when the offer wasn't recorded.
        return float(auction.offered_tonnes if auction.offered_tonnes is not None else auction.sold_tonnes)


class ImportRowSerializer(serializers.Serializer):
    """One row of an uploaded timetable, as previewed before saving."""

    row = serializers.IntegerField()
    union = serializers.IntegerField(source="union.pk", allow_null=True, default=None)
    union_name = serializers.SerializerMethodField()
    number = serializers.IntegerField(allow_null=True)
    date = serializers.DateField(allow_null=True)
    venue = serializers.CharField()
    reference = serializers.CharField()
    offered_tonnes = serializers.DecimalField(max_digits=10, decimal_places=3, coerce_to_string=False, allow_null=True)
    problems = serializers.ListField(child=serializers.CharField())
    duplicate = serializers.BooleanField()
    ready = serializers.BooleanField()

    def get_union_name(self, row) -> str:
        return row.union.name if row.union else row.union_text


class AuctionTimetableSerializer(serializers.ModelSerializer):
    union_name = serializers.CharField(source="union.name", read_only=True, default="")
    file = serializers.FileField(write_only=True)
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = AuctionTimetable
        fields = ["id", "title", "union", "union_name", "season", "file", "file_name", "uploaded_at"]
        read_only_fields = ["uploaded_at"]

    def get_file_name(self, timetable) -> str:
        return timetable.file.name.rsplit("/", 1)[-1]

    def validate_file(self, upload):
        if problem := file_problem(upload):
            raise serializers.ValidationError(problem)
        return upload

    def validate_season(self, value: str) -> str:
        value = value.strip()
        if not re.fullmatch(r"\d{4}/\d{2}", value):
            raise serializers.ValidationError("Write the season like 2025/26.")
        return value
