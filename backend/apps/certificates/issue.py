from django.db import transaction
from django.utils import timezone

from apps.traders.models import Trader

from .models import Certificate


@transaction.atomic
def ensure_certificates(trader: Trader) -> None:
    """Issue what an active member is owed and doesn't have yet: the Certificate of Membership once, and a
    Certificate of Clearance for the current membership year. Called at activation, when a renewal is
    confirmed, and when the member opens Certificates (members created before certificates existed)."""
    if trader.status != "ACTIVE":
        return
    # Locks the member's row so two requests at once can't both issue the same certificate.
    Trader.objects.select_for_update().filter(pk=trader.pk).first()
    certificates = Certificate.objects.filter(trader=trader)
    if not certificates.filter(kind=Certificate.Kind.MEMBERSHIP).exists():
        Certificate.objects.create(trader=trader, kind=Certificate.Kind.MEMBERSHIP, business_name=trader.business_name)
    end = trader.membership_end
    has_clearance = certificates.filter(kind=Certificate.Kind.CLEARANCE, valid_until=end).exists()
    if end >= timezone.localdate() and not has_clearance:
        Certificate.objects.create(
            trader=trader, kind=Certificate.Kind.CLEARANCE, business_name=trader.business_name, valid_until=end
        )
