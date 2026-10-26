"""Fees, payment details and receipts.

There is no payment gateway: members pay TCTA by bank deposit or mobile money, upload the receipt,
and an admin confirms it. `Payment` records what was confirmed, for the member's Payments page.
"""

import uuid
from pathlib import PurePath

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.uploads import file_digest, private_storage


class PaymentSettings(models.Model):
    """The fees and TCTA's account details shown on the Payment page. One row, edited in Settings."""

    registration_fee = models.PositiveIntegerField(default=2_000_000, help_text="TZS, paid once on joining.")
    annual_fee = models.PositiveIntegerField(default=1_000_000, help_text="TZS, paid each season.")
    bank_name = models.CharField(max_length=100, blank=True)
    account_name = models.CharField(max_length=150, blank=True)
    account_number = models.CharField(max_length=50, blank=True)
    branch = models.CharField(max_length=100, blank=True)
    mobile_money = models.TextField(blank=True, help_text="One per line, e.g. 'M-Pesa: 0754 000 000 (TCTA Ltd)'.")
    instructions = models.TextField(blank=True, help_text="Anything else payers should know.")
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        verbose_name = "payment settings"
        verbose_name_plural = "payment settings"

    def __str__(self) -> str:
        return "Payment settings"

    @classmethod
    def current(cls) -> "PaymentSettings":
        settings_row, _ = cls.objects.get_or_create(pk=1)
        return settings_row

    @property
    def joining_total(self) -> int:
        """What a new member pays before activation: registration plus the first season."""
        return self.registration_fee + self.annual_fee


def receipt_file_path(receipt: "Receipt", filename: str) -> str:
    return f"receipts/{timezone.localdate().year}/{uuid.uuid4().hex}{PurePath(filename).suffix.lower()}"


class Receipt(models.Model):
    """Proof of a payment, uploaded by an applicant (or later a member renewing), checked by an admin."""

    class Method(models.TextChoices):
        BANK = "BANK", "Bank deposit / transfer"
        MPESA = "MPESA", "M-Pesa"
        TIGO_PESA = "TIGO_PESA", "Mixx by Yas (Tigo Pesa)"
        AIRTEL_MONEY = "AIRTEL_MONEY", "Airtel Money"
        HALOPESA = "HALOPESA", "HaloPesa"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Waiting for confirmation"
        CONFIRMED = "CONFIRMED", "Confirmed"
        REJECTED = "REJECTED", "Rejected"

    # An applicant's receipt (registration) or a member's (renewal).
    application = models.ForeignKey(
        "traders.Application", null=True, blank=True, on_delete=models.CASCADE, related_name="receipts"
    )
    trader = models.ForeignKey(
        "traders.Trader", null=True, blank=True, on_delete=models.CASCADE, related_name="renewal_receipts"
    )
    method = models.CharField(max_length=20, choices=Method.choices)
    reference = models.CharField(max_length=100, help_text="Bank or mobile money transaction reference.")
    amount = models.PositiveIntegerField(help_text="TZS, as the payer reported it.")
    paid_on = models.DateField()
    # Optional only for a payment an admin received at the office and recorded themselves.
    file = models.FileField(upload_to=receipt_file_path, storage=private_storage, blank=True)
    name = models.CharField(max_length=255, blank=True)
    size = models.PositiveIntegerField(default=0)
    sha256 = models.CharField(max_length=64, blank=True, db_index=True, editable=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    submitted_at = models.DateTimeField(default=timezone.now, editable=False)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT, related_name="+"
    )
    rejection_reason = models.TextField(blank=True)

    class Meta:
        ordering = ["submitted_at", "id"]
        indexes = [models.Index(fields=["status"]), models.Index(fields=["reference"])]

    def __str__(self) -> str:
        return f"{self.get_method_display()} {self.reference}"

    def save(self, *args, **kwargs):
        if self.file and not self.sha256:
            self.sha256 = file_digest(self.file)
        super().save(*args, **kwargs)

    @property
    def duplicate_reference(self) -> bool:
        """Another receipt quotes the same transaction reference: possibly the same payment twice."""
        return Receipt.objects.filter(reference__iexact=self.reference.strip()).exclude(pk=self.pk).exists()


class Payment(models.Model):
    """A confirmed payment, shown on the member's Payments page."""

    class Type(models.TextChoices):
        REGISTRATION_FEE = "REGISTRATION_FEE", "Registration fee"
        ANNUAL_FEE = "ANNUAL_FEE", "Annual membership fee"

    trader = models.ForeignKey("traders.Trader", on_delete=models.PROTECT, related_name="payments")
    reference = models.CharField(max_length=50, unique=True, editable=False)
    type = models.CharField(max_length=20, choices=Type.choices)
    amount = models.PositiveIntegerField(help_text="TZS")
    season = models.PositiveIntegerField()
    paid_on = models.DateField()
    # Annual fees: the last day of the membership year it paid for.
    valid_until = models.DateField(null=True, blank=True)
    receipt = models.OneToOneField(Receipt, null=True, blank=True, on_delete=models.SET_NULL, related_name="payment")
    confirmed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.PROTECT, related_name="+"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-paid_on", "-id"]

    def __str__(self) -> str:
        return f"{self.reference} {self.get_type_display()}"

    def save(self, *args, **kwargs):
        if not self.reference:
            from apps.traders.models import next_sequence_id

            self.reference = next_sequence_id(Payment, "reference", f"TCTA-PAY-{self.paid_on.year}-")
        super().save(*args, **kwargs)


class RenewalReminder(models.Model):
    """A renewal reminder emailed to a member, so each one goes out once per membership end date."""

    class Kind(models.TextChoices):
        OPEN = "OPEN", "Renewal open (60 days before the end)"
        SOON = "SOON", "14 days before the end"
        ENDED = "ENDED", "Membership ended"
        LAPSED = "LAPSED", "Grace period over"

    trader = models.ForeignKey("traders.Trader", on_delete=models.CASCADE, related_name="renewal_reminders")
    valid_until = models.DateField(help_text="The membership end date the reminder was about.")
    kind = models.CharField(max_length=10, choices=Kind.choices)
    sent_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-sent_at"]
        constraints = [
            models.UniqueConstraint(fields=["trader", "valid_until", "kind"], name="one_reminder_per_kind_and_end_date")
        ]

    def __str__(self) -> str:
        return f"{self.trader} {self.get_kind_display()}"
