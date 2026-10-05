"""
Public website content that TCTA admins publish: News & Updates (later also market bulletins and events).

Files are kept in the private storage like every other upload and served by the API, so drafts'
files are never reachable by URL.
"""

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.uploads import private_storage


class NewsPost(models.Model):
    """A piece of News & Updates: informative only (TCTA news, industry news, market updates, regulations)."""

    class Category(models.TextChoices):
        TCTA_NEWS = "TCTA_NEWS", "TCTA News"
        CASHEW_INDUSTRY = "CASHEW_INDUSTRY", "Cashew Industry"
        MARKET_UPDATE = "MARKET_UPDATE", "Market Updates"
        REGULATORY = "REGULATORY", "Regulatory"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PUBLISHED = "PUBLISHED", "Published"

    title = models.CharField(max_length=255)
    category = models.CharField(max_length=30, choices=Category.choices)
    summary = models.TextField(max_length=500, help_text="Shown on the news cards.")
    body = models.TextField(blank=True, help_text="The full article.")
    image = models.ImageField(storage=private_storage, upload_to="news/images/", blank=True)
    attachment = models.FileField(storage=private_storage, upload_to="news/attachments/", blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    published_on = models.DateField(default=timezone.localdate, help_text="The date shown on the post.")

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="news_posts"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "News post"
        verbose_name_plural = "News & Updates"
        ordering = ["-published_on", "-created_at"]
        indexes = [models.Index(fields=["status", "-published_on"])]

    def __str__(self) -> str:
        return self.title


class Event(models.Model):
    """Something that happens on a date: meetings, trainings, industry events and exhibitions."""

    class Type(models.TextChoices):
        MEMBER_MEETING = "MEMBER_MEETING", "Member Meeting"
        TRAINING = "TRAINING", "Training"
        INDUSTRY_EVENT = "INDUSTRY_EVENT", "Industry Event"
        TCTA_MEETING = "TCTA_MEETING", "TCTA Meeting"
        EXHIBITION = "EXHIBITION", "Exhibition"

    Status = NewsPost.Status

    title = models.CharField(max_length=255)
    type = models.CharField(max_length=30, choices=Type.choices)
    location = models.CharField(max_length=255)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True, help_text="Leave empty for a one-day event.")
    date_confirmed = models.BooleanField(
        default=True, help_text="Off: only the month is shown, with 'Date to be confirmed'."
    )
    description = models.TextField(blank=True)
    image = models.ImageField(storage=private_storage, upload_to="events/", blank=True)
    booth = models.CharField(max_length=255, blank=True, help_text="TCTA's booth or stand, for exhibitions.")
    contact = models.CharField(max_length=255, blank=True, help_text="Who to contact, or how to register.")
    registration_open = models.BooleanField(default=False)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="events_created"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_date", "title"]
        indexes = [models.Index(fields=["status", "start_date"])]

    def __str__(self) -> str:
        return self.title


class MarketBulletin(models.Model):
    """TCTA's official market bulletin: a numbered issue for a period, usually with the bulletin as a PDF."""

    Status = NewsPost.Status

    issue_number = models.CharField(max_length=30, blank=True, help_text="e.g. 12 or 2026/09")
    title = models.CharField(max_length=255)
    period = models.CharField(max_length=100, help_text="The period it covers, e.g. September 2026.")
    summary = models.TextField(help_text="Shown on the bulletin list.")
    content = models.TextField(blank=True, help_text="The bulletin's text, if it isn't only in the PDF.")
    pdf = models.FileField(storage=private_storage, upload_to="bulletins/", blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    published_on = models.DateField(default=timezone.localdate)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="bulletins_written"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Market bulletin"
        ordering = ["-published_on", "-created_at"]
        indexes = [models.Index(fields=["status", "-published_on"])]

    def __str__(self) -> str:
        return f"{self.issue_number} {self.title}".strip()


class ContactMessage(models.Model):
    """A message sent from the website's Contact page, handled by the secretariat."""

    class Subject(models.TextChoices):
        MEMBERSHIP = "MEMBERSHIP", "Membership Enquiry"
        MEMBER_SUPPORT = "MEMBER_SUPPORT", "Member Support"
        ONE_STOP_CENTRE = "ONE_STOP_CENTRE", "One-Stop Centre"
        GENERAL = "GENERAL", "General Enquiry"
        OTHER = "OTHER", "Other"

    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    subject = models.CharField(max_length=30, choices=Subject.choices)
    message = models.TextField(max_length=5000)
    received_at = models.DateTimeField(auto_now_add=True)

    handled = models.BooleanField(default=False)
    handled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="messages_handled"
    )
    handled_at = models.DateTimeField(null=True, blank=True)
    note = models.TextField(blank=True, help_text="For TCTA only, e.g. how it was answered.")

    class Meta:
        ordering = ["-received_at"]
        indexes = [models.Index(fields=["handled", "-received_at"])]

    def __str__(self) -> str:
        return f"{self.name}: {self.get_subject_display()}"
