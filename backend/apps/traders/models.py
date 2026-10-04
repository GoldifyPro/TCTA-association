from datetime import date

from django.conf import settings
from django.db import models
from django.utils import timezone


class Trader(models.Model):
    """A TCTA member's business profile. The login account (`user`) holds the member's single email."""

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("PENDING", "Pending Approval"),
        ("INACTIVE", "Inactive"),
        ("SUSPENDED", "Suspended"),
    ]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="trader_profile")

    # Business Information
    business_name = models.CharField(max_length=255)
    member_id = models.CharField(
        max_length=50, unique=True, blank=True, help_text="Generated automatically if left empty."
    )
    contact_person = models.CharField(max_length=255)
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
    valid_until = models.DateField(
        null=True,
        blank=True,
        help_text="Last day of the current membership. Set to 31 December of the approval year when left empty.",
    )

    # Certificate Flags (Independent)
    membership_cert_issued = models.BooleanField(default=False)
    clearance_cert_issued = models.BooleanField(default=False)

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Member"
        verbose_name_plural = "Members"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["member_id"]),
        ]

    def __str__(self) -> str:
        return f"{self.business_name} ({self.member_id})"

    def save(self, *args, **kwargs):
        if not self.member_id:
            self.member_id = self.next_member_id()
        if self.status == "ACTIVE":
            self.approval_date = self.approval_date or timezone.localdate()
            self.valid_until = self.valid_until or date(self.approval_date.year, 12, 31)
        super().save(*args, **kwargs)

    @property
    def email(self) -> str:
        """The member's one email: their login and where TCTA contacts them."""
        return self.user.email

    @property
    def season(self) -> int:
        """The cashew season (calendar year) the membership covers."""
        return (self.valid_until or self.approval_date or self.join_date or timezone.localdate()).year

    @property
    def membership_end(self) -> date:
        return self.valid_until or date(self.season, 12, 31)

    @staticmethod
    def next_member_id(year: int | None = None) -> str:
        """Next ID in the `TCTA-MEM-<year>-<00001>` sequence."""
        prefix = f"TCTA-MEM-{year or timezone.localdate().year}-"
        last = (
            Trader.objects.filter(member_id__startswith=prefix)
            .order_by("-member_id")
            .values_list("member_id", flat=True)
            .first()
        )
        sequence = int(last.removeprefix(prefix)) + 1 if last else 1
        return f"{prefix}{sequence:05d}"
