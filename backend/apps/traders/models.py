import uuid
from datetime import date, timedelta
from pathlib import PurePath

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.uploads import file_digest, private_storage

RENEWAL_WINDOW_DAYS = 60  # renewal opens this many days before the membership ends
GRACE_DAYS = 30  # after it ends, full access continues this long; then only Payments and Account


def one_year_from(start: date) -> date:
    """The last day of a membership year that starts on `start`: 10 Mar 2026 → 9 Mar 2027."""
    try:
        return start.replace(year=start.year + 1) - timedelta(days=1)
    except ValueError:  # starts on 29 February
        return date(start.year + 1, 2, 28)


class Trader(models.Model):
    """A TCTA member's business profile. The login account (`user`) holds the member's single email."""

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("PENDING", "Pending Approval"),
        ("INACTIVE", "Inactive"),
        ("SUSPENDED", "Suspended"),
        ("BLOCKED", "Blocked"),
    ]

    # Members with these statuses cannot sign in or use the API; this is what they are told.
    ACCESS_REFUSED = {
        "PENDING": "Your membership has not been approved yet. Please contact TCTA.",
        "SUSPENDED": "Your membership is suspended. Please contact TCTA.",
        "INACTIVE": "Your membership is inactive. Please contact TCTA.",
        "BLOCKED": "Your membership has been terminated. Please contact TCTA.",
    }
    BLOCKED_STATUSES = tuple(ACCESS_REFUSED)

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="trader_profile")

    # Business Information
    business_name = models.CharField(max_length=255)
    member_id = models.CharField(
        max_length=50, unique=True, blank=True, help_text="Generated automatically if left empty."
    )
    brela_number = models.CharField("BRELA registration number", max_length=50, blank=True)
    tin_number = models.CharField("TIN number", max_length=50, blank=True)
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
        help_text="Last day of the current membership. Set to one year from approval when left empty; "
        "each confirmed annual fee adds a year.",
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
            self.valid_until = self.valid_until or one_year_from(self.approval_date)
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
        return self.valid_until or one_year_from(self.approval_date or self.join_date or timezone.localdate())

    @property
    def renewal_opens_on(self) -> date:
        return self.membership_end - timedelta(days=RENEWAL_WINDOW_DAYS)

    @property
    def access_until(self) -> date:
        """The last day of the grace period: after it, only Payments and Account until the member renews."""
        return self.membership_end + timedelta(days=GRACE_DAYS)

    @property
    def membership_state(self) -> str:
        """CURRENT, RENEWAL_DUE (renewal open), GRACE (ended, full access) or LAPSED (Payments and Account only)."""
        today = timezone.localdate()
        if today > self.access_until:
            return "LAPSED"
        if today > self.membership_end:
            return "GRACE"
        if today >= self.renewal_opens_on:
            return "RENEWAL_DUE"
        return "CURRENT"

    def renewed_until(self, paid_on: date) -> date:
        """Where a year's fee paid on `paid_on` takes the membership: a year on from the current end if paid
        before it (no days lost), otherwise a year from the payment."""
        return one_year_from(max(self.membership_end + timedelta(days=1), paid_on))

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


class MemberEvent(models.Model):
    """A change to a member that matters later: status, membership validity or a password reset.

    Append-only. Routine edits (phone, address, ...) are not recorded.
    """

    class Field(models.TextChoices):
        STATUS = "STATUS", "Status"
        VALID_UNTIL = "VALID_UNTIL", "Valid until"
        PASSWORD = "PASSWORD", "Password reset"

    trader = models.ForeignKey(Trader, on_delete=models.CASCADE, related_name="events")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="member_events")
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    field = models.CharField(max_length=20, choices=Field.choices)
    old_value = models.CharField(max_length=50, blank=True)
    new_value = models.CharField(max_length=50, blank=True)
    reason = models.TextField(
        blank=True, help_text="Blocked or suspended: the reason, which was emailed to the member."
    )
    note = models.TextField(blank=True, help_text="Internal note for TCTA staff; never sent to the member.")

    class Meta:
        ordering = ["created_at", "id"]
        verbose_name = "member history entry"
        verbose_name_plural = "member history"

    def __str__(self) -> str:
        return f"{self.trader.member_id}: {self.get_field_display()}"


def next_sequence_id(model, field: str, prefix: str) -> str:
    """Next ID in a `<prefix>00001` sequence stored in `model.<field>`."""
    last = model.objects.filter(**{f"{field}__startswith": prefix}).order_by(f"-{field}").values_list(field, flat=True)
    last = last.first()
    return f"{prefix}{(int(last.removeprefix(prefix)) + 1 if last else 1):05d}"


def application_file_path(instance, filename: str) -> str:
    # A random name, so nothing about the applicant or the original file leaks into the path.
    return f"applications/{instance.application.application_id}/{uuid.uuid4().hex}{PurePath(filename).suffix.lower()}"


class Application(models.Model):
    """A membership application from the public Registration form (no login needed).

    Submitted -> reviewed by an admin -> Approved (awaiting payment) or Rejected. Activation
    (payment confirmed -> member account) follows in the payments step.
    """

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        APPROVED = "APPROVED", "Approved, awaiting payment"
        REJECTED = "REJECTED", "Rejected"
        ACTIVATED = "ACTIVATED", "Activated"

    application_id = models.CharField(max_length=50, unique=True, editable=False)
    company_name = models.CharField(max_length=255)
    brela_number = models.CharField("BRELA registration number", max_length=50)
    tin_number = models.CharField("TIN number", max_length=50)
    location = models.CharField(max_length=255)
    contact_phone = models.CharField(max_length=20)
    contact_email = models.EmailField(help_text="Becomes the member's login when the application is activated.")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    submitted_at = models.DateTimeField(default=timezone.now, editable=False)
    decided_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    trader = models.OneToOneField(Trader, null=True, blank=True, on_delete=models.SET_NULL, related_name="application")

    class Meta:
        ordering = ["-submitted_at", "-application_id"]
        indexes = [models.Index(fields=["status"])]

    def __str__(self) -> str:
        return f"{self.application_id} ({self.company_name})"

    def save(self, *args, **kwargs):
        if not self.application_id:
            year = timezone.localdate(self.submitted_at).year
            self.application_id = next_sequence_id(Application, "application_id", f"TCTA-APP-{year}-")
        super().save(*args, **kwargs)


class ApplicationDirector(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="directors")
    full_name = models.CharField(max_length=255)
    contact_number = models.CharField(max_length=20)
    photo = models.FileField(upload_to=application_file_path, storage=private_storage, blank=True)

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return self.full_name


class ApplicationDocument(models.Model):
    class Kind(models.TextChoices):
        CERT = "CERT", "Certificate of Registration"
        TIN = "TIN", "TIN Certificate"
        LICENSE = "LICENSE", "Business License"
        DIRECTOR_ID = "DIRECTOR_ID", "Director Identification Document"
        OTHER = "OTHER", "Other Relevant Documents"

    REQUIRED = (Kind.CERT, Kind.TIN, Kind.LICENSE, Kind.DIRECTOR_ID)

    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="documents")
    kind = models.CharField(max_length=20, choices=Kind.choices)
    file = models.FileField(upload_to=application_file_path, storage=private_storage)
    name = models.CharField(max_length=255, help_text="The file name as the applicant uploaded it.")
    size = models.PositiveIntegerField()
    # Spots the same file uploaded again, here or in another application (see `applications.same_files`).
    sha256 = models.CharField(max_length=64, blank=True, db_index=True, editable=False)
    checked_at = models.DateTimeField(null=True, blank=True)
    checked_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT, related_name="+"
    )

    class Meta:
        ordering = ["id"]
        constraints = [models.UniqueConstraint(fields=["application", "kind"], name="one_document_per_kind")]

    def __str__(self) -> str:
        return f"{self.application.application_id}: {self.get_kind_display()}"

    def save(self, *args, **kwargs):
        if self.file and not self.sha256:
            self.sha256 = file_digest(self.file)
        super().save(*args, **kwargs)


class ApplicationEvent(models.Model):
    """One step in an application's history. Append-only; `author` is empty for the applicant."""

    class Action(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        DOCUMENT_CHECKED = "DOCUMENT_CHECKED", "Document checked"
        DOCUMENT_UNCHECKED = "DOCUMENT_UNCHECKED", "Document unchecked"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        RECEIPT_SUBMITTED = "RECEIPT_SUBMITTED", "Payment receipt uploaded"
        RECEIPT_CONFIRMED = "RECEIPT_CONFIRMED", "Payment confirmed"
        RECEIPT_REJECTED = "RECEIPT_REJECTED", "Payment receipt rejected"
        ACTIVATED = "ACTIVATED", "Membership activated"

    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name="events")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT, related_name="+"
    )
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    action = models.CharField(max_length=30, choices=Action.choices)
    note = models.TextField(blank=True)

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self) -> str:
        return f"{self.application.application_id}: {self.get_action_display()}"
