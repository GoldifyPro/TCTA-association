from django.utils import timezone

from apps import emails
from apps.content.models import SiteSettings

from .models import Trader

# A member is told when they are blocked or suspended (with the reason), and when they are active again.
STATUS_TEMPLATES = {"BLOCKED": "membership_blocked", "SUSPENDED": "membership_suspended"}
REACTIVATED_FROM = {"SUSPENDED", "INACTIVE", "BLOCKED"}


def announce_status_change(trader: Trader, old: str, new: str, reason: str, changed_by: str) -> None:
    """Email the member about a status change that affects their access, and copy TCTA's inbox. `reason` is
    what the member reads; internal notes never go in."""
    if new in STATUS_TEMPLATES:
        template = STATUS_TEMPLATES[new]
    elif new == "ACTIVE" and old in REACTIVATED_FROM:
        template = "membership_reactivated"
    else:
        return
    context = {
        "name": trader.business_name,
        "member_id": trader.member_id,
        "reason": reason,
        "date": timezone.localdate(),
        "contact": SiteSettings.current().contact_email,
        "link": emails.site_link("/dashboard"),
    }
    emails.send(template, trader.user.email, context)
    emails.notify_tcta(
        "tcta_member_status",
        {**context, "status": dict(Trader.STATUS_CHOICES).get(new, new), "email": trader.user.email, "by": changed_by},
    )
