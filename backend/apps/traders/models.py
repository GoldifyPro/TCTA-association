"""
Trader profile models
"""

from django.conf import settings
from django.db import models


class Trader(models.Model):
    """Trader/Member profile"""

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("PENDING", "Pending Approval"),
        ("INACTIVE", "Inactive"),
        ("SUSPENDED", "Suspended"),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="trader_profile")

    # Business Information
    business_name = models.CharField(max_length=255)
    member_id = models.CharField(max_length=50, unique=True)
    contact_person = models.CharField(max_length=255)
    business_email = models.EmailField()
    business_phone = models.CharField(max_length=20)
    business_address = models.TextField(blank=True)

    # Location
    location = models.CharField(max_length=255)
    region = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default="Tanzania")

    # Status & Dates
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    join_date = models.DateField(auto_now_add=True)
    approval_date = models.DateField(null=True, blank=True)

    # Certificate Flags (Independent)
    membership_cert_issued = models.BooleanField(default=False)
    clearance_cert_issued = models.BooleanField(default=False)

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Trader"
        verbose_name_plural = "Traders"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["member_id"]),
        ]

    def __str__(self) -> str:
        return f"{self.business_name} ({self.member_id})"
