"""Review rules for membership applications: who they collide with and whether they can be approved."""

from django.db.models import Q

from apps.accounts.models import User

from .models import Application, ApplicationDocument, Trader

# Flags that stop an application from being approved.
BLOCKING_FLAGS = {"BLOCKED_MEMBER", "EXISTING_MEMBER", "EMAIL_IN_USE"}


def _matches(application: Application, email_field: str) -> Q:
    query = Q(**{f"{email_field}__iexact": application.contact_email})
    if application.brela_number:
        query |= Q(brela_number__iexact=application.brela_number)
    if application.tin_number:
        query |= Q(tin_number__iexact=application.tin_number)
    return query


def _matched_by(application: Application, email: str, brela: str, tin: str) -> str:
    fields = []
    if email.lower() == application.contact_email.lower():
        fields.append("email")
    if brela and brela.lower() == application.brela_number.lower():
        fields.append("BRELA number")
    if tin and tin.lower() == application.tin_number.lower():
        fields.append("TIN")
    return ", ".join(fields)


def application_flags(application: Application) -> list[dict]:
    """Warnings for the reviewing admin. Kinds in `BLOCKING_FLAGS` prevent approval."""
    flags = []
    members = Trader.objects.filter(_matches(application, "user__email")).select_related("user")
    if application.trader_id:
        members = members.exclude(pk=application.trader_id)
    for trader in members:
        matched = _matched_by(application, trader.user.email, trader.brela_number, trader.tin_number)
        if trader.status == "BLOCKED":
            message = (
                f"Matches blocked member {trader.member_id} ({trader.business_name}) by {matched}. "
                "It cannot be approved."
            )
            flags.append({"kind": "BLOCKED_MEMBER", "message": message})
        else:
            message = (
                f"Matches existing member {trader.member_id} ({trader.business_name}) by {matched}. "
                "Update or reactivate that member instead."
            )
            flags.append({"kind": "EXISTING_MEMBER", "message": message})

    others = User.objects.filter(email__iexact=application.contact_email, trader_profile__isnull=True)
    if application.status != Application.Status.ACTIVATED and others.exists():
        message = "Another account (not a member) already uses this email, so it cannot become the member's login."
        flags.append({"kind": "EMAIL_IN_USE", "message": message})

    open_statuses = [Application.Status.SUBMITTED, Application.Status.APPROVED]
    duplicates = (
        Application.objects.filter(_matches(application, "contact_email"), status__in=open_statuses)
        .exclude(pk=application.pk)
        .values_list("application_id", flat=True)
    )
    for other in duplicates:
        flags.append(
            {"kind": "OTHER_APPLICATION", "message": f"Another open application ({other}) has the same details."}
        )
    return flags


def approval_problem(application: Application) -> str | None:
    """Why the application cannot be approved right now, if it cannot."""
    if application.status != Application.Status.SUBMITTED:
        return "Only submitted applications can be approved."
    checked = {doc.kind for doc in application.documents.all() if doc.checked_at}
    if not set(ApplicationDocument.REQUIRED) <= checked:
        return "Check every required document before approving."
    if any(flag["kind"] in BLOCKING_FLAGS for flag in application_flags(application)):
        return "This application matches a blocked member, an existing member or another account. See the warnings."
    return None
