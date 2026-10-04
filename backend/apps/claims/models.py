import uuid
from pathlib import PurePath

from django.conf import settings
from django.core.files.storage import storages
from django.db import models
from django.utils import timezone


class Claim(models.Model):
    """An issue a member lodges with TCTA (quality dispute, shortage, fraud, ...)."""

    class Type(models.TextChoices):
        QUALITY_ISSUE = "QUALITY_ISSUE", "Quality issue"
        QUANTITY_SHORTAGE = "QUANTITY_SHORTAGE", "Quantity shortage"
        FRAUD = "FRAUD", "Fraud"
        WAREHOUSE_OPERATOR_ISSUE = "WAREHOUSE_OPERATOR_ISSUE", "Warehouse operator issue"
        POST_PURCHASE_ISSUE = "POST_PURCHASE_ISSUE", "Post-purchase issue"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        UNDER_REVIEW = "UNDER_REVIEW", "Under review"
        IN_PROGRESS = "IN_PROGRESS", "In progress"
        RESOLVED = "RESOLVED", "Resolved"

    claim_id = models.CharField(max_length=50, unique=True, editable=False)
    trader = models.ForeignKey("traders.Trader", on_delete=models.PROTECT, related_name="claims")
    type = models.CharField(max_length=30, choices=Type.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    description = models.TextField()
    details = models.TextField(blank=True)
    submitted_at = models.DateField(default=timezone.localdate, editable=False)
    member_seen_at = models.DateTimeField(
        null=True, blank=True, editable=False, help_text="When the member last opened My Claims."
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-claim_id"]
        indexes = [models.Index(fields=["status"])]

    def __str__(self) -> str:
        return f"{self.claim_id} ({self.trader.business_name})"

    def save(self, *args, **kwargs):
        if not self.claim_id:
            self.claim_id = self.next_claim_id(self.submitted_at.year)
        super().save(*args, **kwargs)

    @staticmethod
    def next_claim_id(year: int) -> str:
        """Next ID in the `TCTA-CLM-<year>-<00001>` sequence."""
        prefix = f"TCTA-CLM-{year}-"
        last = (
            Claim.objects.filter(claim_id__startswith=prefix)
            .order_by("-claim_id")
            .values_list("claim_id", flat=True)
            .first()
        )
        sequence = int(last.removeprefix(prefix)) + 1 if last else 1
        return f"{prefix}{sequence:05d}"

    def record(self, author, *, status: str = "", message: str = "", note: str = "", files=()) -> "ClaimEvent | None":
        """Adds a history entry (with any uploaded files) and applies its status change.

        Returns None if there was nothing to record. Entries are never edited afterwards.
        """
        message, note = message.strip(), note.strip()
        status_from = self.status if status and status != self.status else ""
        status_to = status if status_from else ""
        if not (status_to or message or note or files):
            return None
        if status_to:
            self.status = status_to
            self.save(update_fields=["status", "updated_at"])
        event = self.events.create(
            author=author, status_from=status_from, status_to=status_to, message=message, note=note
        )
        event.attach(files)
        return event

    @property
    def has_new_response(self) -> bool:
        """TCTA wrote to the member since they last opened My Claims."""
        return any(
            event.message
            and event.author_id != self.trader.user_id
            and (self.member_seen_at is None or event.created_at > self.member_seen_at)
            for event in self.events.all()
        )


class ClaimEvent(models.Model):
    """One step in a claim's history: who did what, when. Append-only.

    `message` is part of the conversation the member sees (TCTA's response, or the member's own
    reply when the author is the member); `note` is internal to TCTA. Lodging a claim records the
    first entry (`status_to` SUBMITTED, author the member, with the evidence files).
    """

    claim = models.ForeignKey(Claim, on_delete=models.CASCADE, related_name="events")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="claim_events")
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    status_from = models.CharField(max_length=20, choices=Claim.Status.choices, blank=True)
    status_to = models.CharField(max_length=20, choices=Claim.Status.choices, blank=True)
    message = models.TextField(blank=True, help_text="Seen by the member: TCTA's response or the member's reply.")
    note = models.TextField(blank=True, help_text="Internal; never shown to the member.")

    class Meta:
        ordering = ["created_at", "id"]
        verbose_name = "history entry"
        verbose_name_plural = "history"

    def __str__(self) -> str:
        return f"{self.claim.claim_id} @ {self.created_at:%Y-%m-%d %H:%M}"

    def attach(self, files) -> None:
        for upload in files:
            self.attachments.create(file=upload, name=upload.name[:255], size=upload.size)


def claim_file_path(attachment: "ClaimAttachment", filename: str) -> str:
    # A random name, so nothing about the member or the original file leaks into the path.
    extension = PurePath(filename).suffix.lower()
    return f"claims/{attachment.event.claim.claim_id}/{uuid.uuid4().hex}{extension}"


def private_storage():
    return storages["private"]


class ClaimAttachment(models.Model):
    """Evidence a member uploads with a claim or a reply. Downloaded only through the API."""

    event = models.ForeignKey(ClaimEvent, on_delete=models.CASCADE, related_name="attachments")
    file = models.FileField(upload_to=claim_file_path, storage=private_storage)
    name = models.CharField(max_length=255, help_text="The file name as the member uploaded it.")
    size = models.PositiveIntegerField()

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return self.name
