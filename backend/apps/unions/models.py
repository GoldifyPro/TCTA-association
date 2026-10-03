"""
Cooperative Union models
"""

from django.db import models


class Union(models.Model):
    """Cooperative union/association"""

    name = models.CharField(max_length=255, unique=True)
    location = models.CharField(max_length=255)
    region = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default="Tanzania")

    # Contact
    contact_person = models.CharField(max_length=255, blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=20, blank=True)

    # Details
    members_count = models.IntegerField(default=0)
    logo = models.ImageField(upload_to="union_logos/", null=True, blank=True)
    description = models.TextField(blank=True)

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
