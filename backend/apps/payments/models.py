"""
Payment and transaction models
"""
from django.db import models
from django.conf import settings
import uuid


class Transaction(models.Model):
    """Payment transaction"""

    TRANSACTION_TYPES = [
        ("MEMBERSHIP_FEE", "Membership Fee"),
        ("ANNUAL_FEE", "Annual Fee"),
        ("SERVICE_FEE", "Service Fee"),
        ("OTHER", "Other"),
    ]

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("SUCCESS", "Success"),
        ("FAILED", "Failed"),
        ("CANCELLED", "Cancelled"),
    ]

    # Identifiers
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    transaction_id = models.CharField(max_length=100, unique=True)

    # Relationship
    trader = models.ForeignKey(
        "traders.Trader",
        on_delete=models.CASCADE,
        related_name="transactions"
    )

    # Details
    transaction_type = models.CharField(max_length=50, choices=TRANSACTION_TYPES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default="USD")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")

    # Payment Gateway
    stripe_payment_id = models.CharField(max_length=255, blank=True)
    stripe_charge_id = models.CharField(max_length=255, blank=True)
    payment_method = models.CharField(max_length=50, blank=True)  # card, transfer, etc.

    # Description
    description = models.TextField(blank=True)

    # Dates
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Transaction"
        verbose_name_plural = "Transactions"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["trader", "status"]),
            models.Index(fields=["transaction_type"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self) -> str:
        return f"{self.transaction_id} - {self.get_transaction_type_display()}"
