"""
Auction and Bidding models
"""

from django.conf import settings
from django.db import models
from django.utils import timezone


class Auction(models.Model):
    """Auction listings"""

    STATUS_CHOICES = [
        ("UPCOMING", "Upcoming"),
        ("ONGOING", "Ongoing"),
        ("CLOSED", "Closed"),
        ("CANCELLED", "Cancelled"),
    ]

    # Association
    association = models.CharField(max_length=255)

    # Product Information
    product_name = models.CharField(max_length=255)
    product_description = models.TextField(blank=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default="kg")

    # Pricing
    starting_price = models.DecimalField(max_digits=12, decimal_places=2)
    current_bid = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    reserve_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    # Timeline
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="UPCOMING")

    # Management
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="auctions_created"
    )

    # External Integration
    # NULL (not "") when absent, so manually entered auctions don't collide on the unique constraint.
    external_id = models.CharField(max_length=255, null=True, blank=True, unique=True)
    external_source = models.CharField(max_length=100, blank=True)

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Auction"
        verbose_name_plural = "Auctions"
        ordering = ["-starts_at"]
        indexes = [
            models.Index(fields=["status", "starts_at"]),
            models.Index(fields=["association"]),
        ]

    def __str__(self) -> str:
        return f"{self.product_name} - {self.association}"

    def is_active(self) -> bool:
        return self.status == "ONGOING"

    def time_remaining_minutes(self) -> int:
        if self.status != "ONGOING":
            return 0
        return int((self.ends_at - timezone.now()).total_seconds() / 60)


class Bid(models.Model):
    """Auction bids"""

    auction = models.ForeignKey(Auction, on_delete=models.CASCADE, related_name="bids")
    bidder = models.CharField(max_length=255)  # Can be trader name or ID
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    placed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Bid"
        verbose_name_plural = "Bids"
        ordering = ["-placed_at"]
        indexes = [
            models.Index(fields=["auction", "-placed_at"]),
        ]

    def __str__(self) -> str:
        return f"Bid: {self.amount} on {self.auction.product_name}"
