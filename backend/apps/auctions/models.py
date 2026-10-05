"""
Cashew auctions, as entered by TCTA admins from union and TMX notices.

The auctions themselves run on TMX's Online Trading System; we record the schedule beforehand and
the results afterwards (no live bids). One record moves through the dashboard's screens:
scheduled and in the future → Upcoming; scheduled and today or past → Ongoing (results pending);
sold, unsold or cancelled → Auction History; sold → Quantity Sold.
"""

import datetime
from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.uploads import private_storage


def season_of(day: datetime.date) -> str:
    """The cashew season a date falls in: it starts in July, so 10 Nov 2025 and 5 Jan 2026 are both 2025/26."""
    start = day.year if day.month >= 7 else day.year - 1
    return f"{start}/{(start + 1) % 100:02d}"


def results_problem(status, date, *, sold, highest, lowest, average, offered) -> str | None:
    """What is wrong with an auction's results, if anything (shared by the API and Django admin)."""
    if status in (Auction.Status.SOLD, Auction.Status.UNSOLD) and date and date > timezone.localdate():
        return "Results can only be entered on or after the auction date."
    if status != Auction.Status.SOLD:
        return None
    if None in (sold, highest, lowest, average):
        return "A sold auction needs the tonnes sold and the highest, lowest and average prices."
    if not lowest <= average <= highest:
        return "The average price must be between the lowest and highest prices."
    if offered is not None and sold > offered:
        return "Tonnes sold cannot be more than the tonnes offered."
    return None


class Auction(models.Model):
    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        SOLD = "SOLD", "Sold"
        UNSOLD = "UNSOLD", "Not sold"  # the union refused the prices offered
        CANCELLED = "CANCELLED", "Cancelled"

    union = models.ForeignKey("unions.Union", on_delete=models.PROTECT, related_name="auctions")
    number = models.PositiveIntegerField(null=True, blank=True, help_text="The union's auction number this season.")
    reference = models.CharField(
        max_length=100, blank=True, help_text="The union's or TMX's own ID, e.g. TMX-TANECU-RCN-CAT.001, if any."
    )
    date = models.DateField()
    venue = models.CharField(max_length=255, blank=True, help_text="Where it is held, e.g. warehouse or village.")
    offered_tonnes = models.DecimalField(max_digits=10, decimal_places=3, null=True, blank=True)
    catalogue = models.FileField(storage=private_storage, upload_to="auction_catalogues/", blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)
    sold_tonnes = models.DecimalField(max_digits=10, decimal_places=3, null=True, blank=True)
    # TZS per kg
    highest_price = models.PositiveIntegerField(null=True, blank=True)
    lowest_price = models.PositiveIntegerField(null=True, blank=True)
    average_price = models.PositiveIntegerField(null=True, blank=True)
    notes = models.TextField(blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="auctions_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Auction"
        verbose_name_plural = "Auctions"
        ordering = ["date", "union__name"]
        indexes = [models.Index(fields=["status", "date"])]

    def __str__(self) -> str:
        return f"{self.display_id} ({self.date:%d %b %Y})"

    def clean(self):
        problem = results_problem(
            self.status,
            self.date,
            sold=self.sold_tonnes,
            highest=self.highest_price,
            lowest=self.lowest_price,
            average=self.average_price,
            offered=self.offered_tonnes,
        )
        if problem:
            raise ValidationError(problem)

    @property
    def season(self) -> str:
        return season_of(self.date)

    @property
    def display_id(self) -> str:
        """Their reference when there is one, otherwise e.g. "TANECU #3"."""
        if self.reference:
            return self.reference
        return f"{self.union.name} #{self.number}" if self.number else self.union.name

    @property
    def total_value(self) -> int | None:
        """TZS: tonnes sold × average price per kg."""
        if self.sold_tonnes is None or self.average_price is None:
            return None
        return int(self.sold_tonnes * Decimal(1000) * self.average_price)

    @property
    def remaining_tonnes(self) -> Decimal | None:
        if self.offered_tonnes is None or self.sold_tonnes is None:
            return None
        return max(self.offered_tonnes - self.sold_tonnes, Decimal(0))


class AuctionTimetable(models.Model):
    """An original timetable document (PDF or image) as the union or TMX sent it, for members to open."""

    title = models.CharField(max_length=255)
    union = models.ForeignKey(
        "unions.Union", on_delete=models.SET_NULL, null=True, blank=True, related_name="auction_timetables"
    )
    season = models.CharField(max_length=7, help_text="e.g. 2025/26")
    file = models.FileField(storage=private_storage, upload_to="auction_timetables/")
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self) -> str:
        return self.title
