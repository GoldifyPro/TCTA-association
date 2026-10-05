"""
Cooperative Union models
"""

from django.db import models


class Union(models.Model):
    """A cooperative union whose members (AMCOS) sell cashew through the auctions."""

    name = models.CharField(max_length=50, unique=True, help_text="Short name, e.g. TANECU.")
    full_name = models.CharField(max_length=255, blank=True)
    region = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=255, help_text="Districts or area it covers.")

    # Contact (shown to members)
    contact_person = models.CharField(max_length=255, blank=True)
    contact_phone = models.CharField(max_length=30, blank=True)
    contact_email = models.EmailField(blank=True)
    website = models.URLField(blank=True, help_text="Official website, if any.")

    member_count = models.PositiveIntegerField(
        null=True, blank=True, help_text="Member AMCOS (primary societies). Leave blank if unknown."
    )
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True, help_text="Hidden from members when off.")

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Union"
        verbose_name_plural = "Unions"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["name"]),
            models.Index(fields=["region"]),
        ]

    def __str__(self) -> str:
        return f"{self.name} - {self.location}"
