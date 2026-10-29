"""
Membership renewal: a confirmed annual fee adds a year (see `Trader.renewed_until`).

Members upload a receipt from Payments once renewal opens; an admin confirms or rejects it from the
member's page in Admin › Members, or records a payment received at the office.
"""

import datetime

from django.db import transaction
from django.db.models import Exists, OuterRef
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps import emails
from apps.accounts.models import User
from apps.certificates.issue import ensure_certificates
from apps.traders.models import MemberEvent, Trader

from .models import Payment, PaymentSettings, Receipt, RenewalReminder

SOON_DAYS = 14


def reminder_due(trader: Trader) -> str | None:
    """The renewal reminder this member should have by now (the latest that applies), if any."""
    state = trader.membership_state
    if state == "LAPSED":
        return RenewalReminder.Kind.LAPSED
    if state == "GRACE":
        return RenewalReminder.Kind.ENDED
    if state == "RENEWAL_DUE":
        days_left = (trader.membership_end - timezone.localdate()).days
        return RenewalReminder.Kind.SOON if days_left <= SOON_DAYS else RenewalReminder.Kind.OPEN
    return None


def send_reminders() -> int:
    """Emails each Active member the renewal reminder now due, once per kind and end date. Members whose
    receipt is waiting for confirmation are skipped. Returns how many were sent. Run daily."""
    fee = PaymentSettings.current().annual_fee
    waiting = Receipt.objects.filter(trader=OuterRef("pk"), status=Receipt.Status.SUBMITTED)
    sent = 0
    for trader in Trader.objects.filter(status="ACTIVE").exclude(Exists(waiting)).select_related("user"):
        kind = reminder_due(trader)
        if kind is None:
            continue
        _, created = RenewalReminder.objects.get_or_create(trader=trader, valid_until=trader.membership_end, kind=kind)
        if not created:
            continue
        emails.send(
            "renewal_reminder",
            trader.user.email,
            {
                "kind": kind,
                "name": trader.business_name,
                "member_id": trader.member_id,
                "valid_until": trader.membership_end,
                "access_until": trader.access_until,
                "days_left": (trader.membership_end - timezone.localdate()).days,
                "fee": f"{fee:,}",
                "link": emails.site_link("/dashboard"),
            },
        )
        sent += 1
    return sent


def upload_problem(trader: Trader) -> str | None:
    """Why the member cannot upload a renewal receipt now, if they cannot."""
    if trader.membership_state == "CURRENT":
        return f"Renewal opens on {trader.renewal_opens_on:%d %B %Y}."
    if trader.renewal_receipts.filter(status=Receipt.Status.SUBMITTED).exists():
        return "Your last receipt is still being checked. You will see the result here."
    return None


@transaction.atomic
def confirm(receipt: Receipt, admin: User) -> Payment:
    """The money arrived: record the annual fee and extend the membership by a year."""
    trader = Trader.objects.select_for_update().get(pk=receipt.trader_id)
    old_end = trader.membership_end
    new_end = trader.renewed_until(receipt.paid_on)
    receipt.status = Receipt.Status.CONFIRMED
    receipt.reviewed_at = timezone.now()
    receipt.reviewed_by = admin
    receipt.save(update_fields=["status", "reviewed_at", "reviewed_by"])
    payment = Payment.objects.create(
        trader=trader,
        type=Payment.Type.ANNUAL_FEE,
        amount=receipt.amount,
        season=(new_end + datetime.timedelta(days=1)).year - 1,  # the year the membership year starts
        paid_on=receipt.paid_on,
        confirmed_by=admin,
        valid_until=new_end,
        receipt=receipt,
    )
    trader.valid_until = new_end
    trader.save(update_fields=["valid_until", "updated_at"])
    ensure_certificates(trader)  # the new year's Certificate of Clearance
    trader.events.create(
        author=admin,
        field=MemberEvent.Field.VALID_UNTIL,
        old_value=old_end.isoformat(),
        new_value=new_end.isoformat(),
        reason=f"Annual fee {payment.reference}, TZS {payment.amount:,}",
    )
    emails.send(
        "renewal_confirmed",
        trader.user.email,
        {
            "name": trader.business_name,
            "member_id": trader.member_id,
            "amount": f"{receipt.amount:,}",
            "reference": receipt.reference,
            "valid_until": new_end,
            "link": emails.site_link("/dashboard"),
        },
    )
    return payment


def reject(receipt: Receipt, admin: User, reason: str) -> None:
    if not reason:
        raise ValidationError({"reason": ["Give a reason; the member will see it."]})
    receipt.status = Receipt.Status.REJECTED
    receipt.reviewed_at = timezone.now()
    receipt.reviewed_by = admin
    receipt.rejection_reason = reason
    receipt.save(update_fields=["status", "reviewed_at", "reviewed_by", "rejection_reason"])
    emails.send(
        "receipt_rejected",
        receipt.trader.user.email,
        {
            "reference": receipt.reference,
            "amount": f"{receipt.amount:,}",
            "reason": reason,
            "link": emails.site_link("/dashboard"),
        },
    )
