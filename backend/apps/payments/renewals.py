"""
Membership renewal: a confirmed annual fee adds a year (see `Trader.renewed_until`).

Members upload a receipt from Payments once renewal opens; an admin confirms or rejects it from the
member's page in Registered Traders, or records a payment received at the office.
"""

import datetime

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.accounts.models import User
from apps.traders.models import MemberEvent, Trader

from .models import Payment, Receipt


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
    trader.events.create(
        author=admin,
        field=MemberEvent.Field.VALID_UNTIL,
        old_value=old_end.isoformat(),
        new_value=new_end.isoformat(),
        reason=f"Annual fee {payment.reference}, TZS {payment.amount:,}",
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
