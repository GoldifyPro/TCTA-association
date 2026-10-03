"""
News and bulletin models
"""
from django.db import models
from django.conf import settings


class Bulletin(models.Model):
    """News and market bulletins"""

    BULLETIN_TYPES = [
        ("NEWS", "News"),
        ("MARKET_UPDATE", "Market Update"),
        ("ANNOUNCEMENT", "Announcement"),
        ("ALERT", "Alert"),
    ]

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("PUBLISHED", "Published"),
        ("ARCHIVED", "Archived"),
    ]

    # Content
    title = models.CharField(max_length=255)
    content = models.TextField()
    excerpt = models.TextField(blank=True, help_text="Brief summary")

    # Classification
    bulletin_type = models.CharField(max_length=50, choices=BULLETIN_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="DRAFT")

    # Creator
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="bulletins_created"
    )

    # External Source (if from data pipeline)
    external_source = models.CharField(max_length=100, blank=True)
    external_id = models.CharField(max_length=255, blank=True)

    # Media
    featured_image = models.ImageField(upload_to="bulletins/", blank=True, null=True)

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Bulletin"
        verbose_name_plural = "Bulletins"
        ordering = ["-published_at", "-created_at"]
        indexes = [
            models.Index(fields=["status", "-published_at"]),
            models.Index(fields=["bulletin_type"]),
        ]

    def __str__(self) -> str:
        return self.title
