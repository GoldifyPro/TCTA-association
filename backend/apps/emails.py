"""
Emails the system sends. Plain text, from `templates/emails/<name>.txt`, whose first line is the subject.

Until TCTA chooses an email provider (EMAIL_HOST unset) they are only written to the server log.
They go out after the database change that caused them is saved, and a failure to send is logged
rather than shown to the user: the action itself has already succeeded.
"""

import logging

from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import EmailMessage
from django.db import transaction
from django.template.loader import render_to_string
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

logger = logging.getLogger(__name__)


def site_link(path: str) -> str:
    """An address on the website, e.g. `/application-status`."""
    return f"{settings.FRONTEND_URL.rstrip('/')}{path}"


def password_link(user, *, welcome: bool = False) -> str:
    """A one-time link to choose a password (valid for PASSWORD_RESET_TIMEOUT, until the password changes)."""
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    return site_link(f"/reset-password?uid={uid}&token={token}{'&welcome=1' if welcome else ''}")


def link_days() -> int:
    return settings.PASSWORD_RESET_TIMEOUT // (24 * 60 * 60)


def send(template: str, to: str | list[str], context: dict | None = None, *, reply_to: str = "") -> None:
    recipients = [to] if isinstance(to, str) else [address for address in to if address]
    if not recipients:
        return
    subject, _, body = render_to_string(f"emails/{template}.txt", {"site": site_link(""), **(context or {})}).partition(
        "\n"
    )

    def deliver():
        try:
            EmailMessage(
                subject.strip(),
                body.strip() + "\n",
                settings.DEFAULT_FROM_EMAIL,
                recipients,
                reply_to=[reply_to] if reply_to else None,
            ).send()
        except Exception:
            logger.exception("Could not send the %s email to %s", template, recipients)

    transaction.on_commit(deliver)


def receipt_details(receipt, payer: str, *, renewal: bool = False) -> dict:
    """What TCTA's notice about an uploaded receipt says."""
    return {
        "payer": payer,
        "renewal": renewal,
        "amount": f"{receipt.amount:,}",
        "method": receipt.get_method_display(),
        "reference": receipt.reference,
        "paid_on": receipt.paid_on,
    }


def notify_tcta(template: str, context: dict | None = None, *, reply_to: str = "") -> None:
    """A notice to TCTA's own inbox (TCTA_NOTIFY_EMAILS), e.g. a new application."""
    send(
        template,
        list(settings.TCTA_NOTIFY_EMAILS),
        {"admin_link": site_link("/admin"), **(context or {})},
        reply_to=reply_to,
    )
