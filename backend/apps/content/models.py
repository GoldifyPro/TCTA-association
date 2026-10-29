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
    # Deleting in the dashboard only moves a message to Deleted (and back); Django admin removes it for good.
    deleted_at = models.DateTimeField(null=True, blank=True)
    deleted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="messages_deleted"
    )

    class Meta:
        ordering = ["-received_at"]
        indexes = [models.Index(fields=["handled", "-received_at"])]

    def __str__(self) -> str:
        return f"{self.name}: {self.get_subject_display()}"


class ContactReply(models.Model):
    """An answer TCTA emailed from Admin › Messages (sent from DEFAULT_FROM_EMAIL), kept with the message."""

    contact_message = models.ForeignKey(ContactMessage, on_delete=models.CASCADE, related_name="replies")
    body = models.TextField(max_length=10000)
    sent_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="contact_replies"
    )
    sent_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sent_at"]
        verbose_name_plural = "contact replies"

    def __str__(self) -> str:
        return f"Reply to {self.contact_message}"


class ReplyTemplate(models.Model):
    """A saved answer admins insert into a reply in Admin › Messages ({name} becomes the sender's name)."""

    title = models.CharField(max_length=100)
    body = models.TextField(max_length=5000)
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["title"]

    def __str__(self) -> str:
        return self.title


class SiteSettings(models.Model):
    """TCTA's name and contact details on the website (footer, WhatsApp button). One row, edited in Settings."""

    organization_name = models.CharField(max_length=150, default="TCTA Limited")
    contact_email = models.EmailField(default="info@tcta.co.tz")
    phone = models.CharField(max_length=50, blank=True)
    whatsapp = models.CharField(
        max_length=30,
        blank=True,
        default="+255 757 123 456",
        help_text="The website's WhatsApp button, with the country code. Blank hides the button.",
    )
    address = models.TextField(blank=True, default="P.O. Box 738\nMtwara, Tanzania", help_text="One line per line.")
    members_group_link = models.URLField(
        blank=True,
        help_text="Invite link of the members' WhatsApp group, shown only to paid-up members. Blank hides it.",
    )
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        verbose_name = "site settings"
        verbose_name_plural = "site settings"

    def __str__(self) -> str:
        return "Site settings"

    @classmethod
    def current(cls) -> "SiteSettings":
        settings_row, _ = cls.objects.get_or_create(pk=1)
        return settings_row


class CatalogueProduct(models.Model):
    """A product in the Sales Catalogue, kept by admins and listed to members."""

    class Status(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available"
        OUT_OF_STOCK = "OUT_OF_STOCK", "Out of stock"

    name = models.CharField(max_length=150)
    category = models.CharField(max_length=100, help_text="e.g. Raw Materials, Processed, By-products.")
    grade = models.CharField(max_length=50, blank=True, help_text="e.g. W320, Standard.")
    price_per_kg = models.PositiveIntegerField(help_text="TZS per kg.")
    available_tonnes = models.DecimalField(max_digits=10, decimal_places=3)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.AVAILABLE)
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        ordering = ["category", "name"]

    def __str__(self) -> str:
        return f"{self.name} ({self.grade})" if self.grade else self.name


class TeamMember(models.Model):
    """A person (or a role still to be filled) on the public Team page, kept by admins. One of them can be the
    one whose name certificates print as Chairperson or Secretary."""

    class Group(models.TextChoices):
        LEADERSHIP = "LEADERSHIP", "Leadership Council"
        SECRETARIAT = "SECRETARIAT", "Secretariat"

    class Signs(models.TextChoices):
        CHAIRPERSON = "CHAIRPERSON", "Chairperson"
        SECRETARY = "SECRETARY", "Secretary"

    name = models.CharField(max_length=120, blank=True, help_text="Blank while the post is vacant.")
    role = models.CharField(max_length=120, help_text="e.g. Chairperson, Finance & Accounts.")
    group = models.CharField(max_length=20, choices=Group.choices, default=Group.LEADERSHIP)
    bio = models.TextField(blank=True)
    photo = models.ImageField(storage=private_storage, upload_to="team/", blank=True)
    order = models.PositiveIntegerField(default=0, help_text="Smaller numbers come first.")
    is_visible = models.BooleanField(default=True)
    signs_as = models.CharField(
        max_length=20, choices=Signs.choices, blank=True, help_text="Whose name certificates print at this signature."
    )
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        ordering = ["group", "order", "id"]
        constraints = [
            models.UniqueConstraint(fields=["signs_as"], condition=~models.Q(signs_as=""), name="one_signer_per_title")
        ]

    def __str__(self) -> str:
        return f"{self.role}: {self.name or '(vacant)'}"

    @classmethod
    def signer(cls, title: str) -> str:
        """The name certificates print for this signature ('' prints the title alone)."""
        return cls.objects.filter(signs_as=title).values_list("name", flat=True).first() or ""
