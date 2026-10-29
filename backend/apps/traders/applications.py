"""Review rules for membership applications: who they collide with and whether they can be approved."""

from django.db import transaction
from django.db.models import Q

from apps import emails
from apps.accounts.models import User
from apps.certificates.issue import ensure_certificates
from apps.content.models import SiteSettings
from apps.payments.models import Payment, PaymentSettings, Receipt

from .models import Application, ApplicationDocument, ApplicationEvent, Trader
from .passwords import generate_temporary_password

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

    if same_files(application):
        message = "The same file was uploaded more than once (marked on the documents). Check each is the right one."
        flags.append({"kind": "SAME_FILE", "message": message})
    return flags


def same_files(application: Application) -> dict[tuple[str, int], list[str]]:
    """
    What else each of the application's files is identical to (by content, whatever the file name):
    {("document" | "receipt", id): ["Business License", "a payment receipt of TCTA-APP-2026-00002", ...]}.
    Only files that match something are listed. A warning, never a reason to refuse.
    """
    own = [("document", doc.id, doc.get_kind_display(), doc.sha256) for doc in application.documents.all()]
    own += [("receipt", r.id, f"Payment receipt {r.reference}", r.sha256) for r in application.receipts.all()]
    hashes = {digest for *_, digest in own if digest}
    if not hashes:
        return {}

    elsewhere: dict[str, list[str]] = {}
    other_documents = (
        ApplicationDocument.objects.filter(sha256__in=hashes)
        .exclude(application=application)
        .select_related("application")
    )
    for doc in other_documents:
        elsewhere.setdefault(doc.sha256, []).append(f"{doc.get_kind_display()} of {doc.application.application_id}")
    other_receipts = (
        Receipt.objects.filter(sha256__in=hashes)
        .exclude(application=application)
        .select_related("application", "trader")
    )
    for receipt in other_receipts:
        owner = receipt.application.application_id if receipt.application else receipt.trader.member_id
        elsewhere.setdefault(receipt.sha256, []).append(f"a payment receipt of {owner}")

    matches = {}
    for kind, pk, _label, digest in own:
        if not digest:
            continue
        same = [other for o_kind, o_pk, other, d in own if d == digest and (o_kind, o_pk) != (kind, pk)]
        same += elsewhere.get(digest, [])
        if same:
            matches[(kind, pk)] = same
    return matches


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


def amount_confirmed(application: Application) -> int:
    return sum(r.amount for r in application.receipts.all() if r.status == Receipt.Status.CONFIRMED)


def activation_problem(application: Application) -> str | None:
    """Why the applicant cannot be made a member yet, if they cannot."""
    if application.status != Application.Status.APPROVED:
        return "Only approved applications can be activated."
    due = PaymentSettings.current().joining_total
    if amount_confirmed(application) < due:
        return f"Confirm payments of at least TZS {due:,} first."
    if any(flag["kind"] in BLOCKING_FLAGS for flag in application_flags(application)):
        return "This application matches a blocked member, an existing member or another account. See the warnings."
    return None


@transaction.atomic
def activate(application: Application, admin: User) -> tuple[Trader, str]:
    """Turns a paid application into an Active member. Returns the member and their temporary password."""
    password = generate_temporary_password()
    user = User.objects.create_user(
        application.contact_email, password, role=User.Role.MEMBER, must_change_password=True
    )
    first_director = application.directors.first()
    trader = Trader.objects.create(
        user=user,
        business_name=application.company_name,
        brela_number=application.brela_number,
        tin_number=application.tin_number,
        contact_person=first_director.full_name if first_director else "",
        business_phone=application.contact_phone,
        location=application.location,
        status="ACTIVE",
    )
    fees = PaymentSettings.current()
    confirmed = [r for r in application.receipts.all() if r.status == Receipt.Status.CONFIRMED]
    paid_on = max(r.paid_on for r in confirmed)
    for kind, amount in (
        (Payment.Type.REGISTRATION_FEE, fees.registration_fee),
        (Payment.Type.ANNUAL_FEE, fees.annual_fee),
    ):
        Payment.objects.create(
            trader=trader,
            type=kind,
            amount=amount,
            season=trader.approval_date.year,
            paid_on=paid_on,
            confirmed_by=admin,
            valid_until=trader.valid_until if kind == Payment.Type.ANNUAL_FEE else None,
        )
    application.trader = trader
    application.status = Application.Status.ACTIVATED
    application.save(update_fields=["trader", "status"])
    application.events.create(author=admin, action=ApplicationEvent.Action.ACTIVATED, note=trader.member_id)
    ensure_certificates(trader)
    emails.send(
        "welcome_member",
        user.email,
        {
            "name": trader.business_name,
            "email": user.email,
            "member_id": trader.member_id,
            "valid_until": trader.valid_until,
            "link": emails.password_link(user, welcome=True),
            "days": emails.link_days(),
            "portal": emails.site_link("/dashboard"),
            "group_link": SiteSettings.current().members_group_link,
        },
    )
    return trader, password
