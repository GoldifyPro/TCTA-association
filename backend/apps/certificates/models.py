"""
Certificate models - Two independent certificate system
"""
from django.db import models
from django.conf import settings
import uuid


class Certificate(models.Model):
    """Certificate of Membership or Clearance"""

    TYPE_CHOICES = [
        ("MEMBERSHIP", "Membership Certificate"),
        ("CLEARANCE", "Certificate of Clearance"),
    ]

    STATUS_CHOICES = [
        ("ISSUED", "Issued"),
        ("PENDING", "Pending"),
        ("EXPIRED", "Expired"),
        ("REVOKED", "Revoked"),
    ]

    # Identifiers
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    certificate_number = models.CharField(max_length=50, unique=True)

    # Relationship
    trader = models.ForeignKey(
        "traders.Trader",
        on_delete=models.CASCADE,
        related_name="certificates"
    )

    # Type & Status
    certificate_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")

    # File
    certificate_file = models.FileField(upload_to="certificates/%Y/%m/", null=True, blank=True)

    # Dates
    issued_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Certificate"
        verbose_name_plural = "Certificates"
        ordering = ["-created_at"]
        unique_together = ["trader", "certificate_type"]
        indexes = [
            models.Index(fields=["trader", "certificate_type"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self) -> str:
        return f"{self.trader.business_name} - {self.get_certificate_type_display()}"

    def save(self, *args, **kwargs):
        """Auto-generate certificate number if not set"""
        if not self.certificate_number:
            import uuid
            self.certificate_number = f"CERT-{self.certificate_type[0]}-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)
