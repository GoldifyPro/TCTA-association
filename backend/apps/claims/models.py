from django.conf import settings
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

    def record(self, author, *, status: str = "", response: str = "", note: str = "") -> "ClaimEvent | None":
        """Adds a history entry and applies its status change; returns None if nothing changed.

        Entries are never edited afterwards.
        """
        response, note = response.strip(), note.strip()
        status_from = self.status if status and status != self.status else ""
        status_to = status if status_from else ""
        if not (status_to or response or note):
            return None
        if status_to:
            self.status = status_to
            self.save(update_fields=["status", "updated_at"])
        return self.events.create(
            author=author, status_from=status_from, status_to=status_to, response=response, note=note
        )


class ClaimEvent(models.Model):
    """One step in a claim's history: who did what, when. Append-only.

    `response` is shown to the member; `note` is internal to TCTA. Lodging a claim records the
    first entry (`status_to` SUBMITTED, author the member).
    """

    claim = models.ForeignKey(Claim, on_delete=models.CASCADE, related_name="events")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="claim_events")
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    status_from = models.CharField(max_length=20, choices=Claim.Status.choices, blank=True)
    status_to = models.CharField(max_length=20, choices=Claim.Status.choices, blank=True)
    response = models.TextField(blank=True, help_text="Sent to the member.")
    note = models.TextField(blank=True, help_text="Internal; never shown to the member.")

    class Meta:
        ordering = ["created_at", "id"]
        verbose_name = "history entry"
        verbose_name_plural = "history"

    def __str__(self) -> str:
        return f"{self.claim.claim_id} @ {self.created_at:%Y-%m-%d %H:%M}"
