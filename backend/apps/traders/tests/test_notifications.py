"""Emails about applications, and TCTA's notices (new applications, receipts, contact messages, claims)."""

from datetime import timedelta

import pytest
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory

from .test_applications import submit

pytestmark = pytest.mark.django_db

TCTA = "office@tcta.co.tz"


@pytest.fixture(autouse=True)
def tcta_inbox(settings):
    settings.TCTA_NOTIFY_EMAILS = [TCTA]


@pytest.fixture
def sent(django_capture_on_commit_callbacks):
    """Runs a request and returns the emails it sent, by recipient."""

    def run(action):
        mail.outbox.clear()
        with django_capture_on_commit_callbacks(execute=True):
            response = action()
        assert response.status_code < 300, response.content
        return {address: message for message in mail.outbox for address in message.to}

    return run


def test_applying_emails_the_applicant_and_tcta(api_client, sent):
    emails = sent(lambda: submit(api_client))
    number = next(iter(emails.values())).body.split("TCTA-APP-")[1][:10]

    receipt = emails["info@coastal.tz"]
    assert receipt.subject == f"TCTA application received: TCTA-APP-{number}"
    assert "http://localhost:5173/application-status" in receipt.body
    notice = emails[TCTA]
    assert notice.subject == "New membership application: Coastal Cashew Traders Ltd"
    assert "+255 654 321 098" in notice.body
    assert "http://localhost:5173/admin" in notice.body


def test_approval_and_rejection_are_emailed(api_client, sent):
    first = submit(api_client).json()["application_id"]
    second = submit(api_client, contact_email="other@coastal.tz", tin_number="TIN-999", brela_number="B-2").json()[
        "application_id"
    ]
    api_client.force_authenticate(AdminFactory())
    for document in api_client.get(f"/api/traders/applications/{first}/").json()["documents"]:
        api_client.post(f"/api/traders/applications/{first}/documents/{document['id']}/check/", {"checked": True})

    approved = sent(lambda: api_client.post(f"/api/traders/applications/{first}/approve/"))["info@coastal.tz"]
    assert approved.subject == "Your TCTA application is approved: next, payment"
    assert "TZS 3,000,000" in approved.body
    assert f"Use {first} as the payment reference" in approved.body

    rejected = sent(lambda: api_client.post(f"/api/traders/applications/{second}/reject/", {"reason": "TIN expired."}))
    assert "Reason: TIN expired." in rejected["other@coastal.tz"].body


def test_receipts_notify_tcta_and_a_rejection_reaches_the_applicant(api_client, sent):
    number = submit(api_client).json()["application_id"]
    admin = AdminFactory()
    api_client.force_authenticate(admin)
    for document in api_client.get(f"/api/traders/applications/{number}/").json()["documents"]:
        api_client.post(f"/api/traders/applications/{number}/documents/{document['id']}/check/", {"checked": True})
    api_client.post(f"/api/traders/applications/{number}/approve/")
    api_client.force_authenticate(None)

    upload = {
        "email": "info@coastal.tz",
        "application_id": number,
        "method": "MPESA",
        "reference": "QK7H2M9XPL",
        "amount": 3_000_000,
        "paid_on": timezone.localdate().isoformat(),
        "file": SimpleUploadedFile("slip.pdf", b"%PDF-1.4"),
    }
    notice = sent(lambda: api_client.post("/api/traders/applications/receipts/", upload, format="multipart"))[TCTA]
    assert notice.subject == "Payment receipt to confirm: Coastal Cashew Traders Ltd"
    assert "TZS 3,000,000" in notice.body and "Membership Applications" in notice.body

    api_client.force_authenticate(admin)
    receipt_id = api_client.get(f"/api/traders/applications/{number}/").json()["receipts"][0]["id"]
    path = f"/api/traders/applications/{number}/receipts/{receipt_id}/reject/"
    rejected = sent(lambda: api_client.post(path, {"reason": "Not in our account."}))["info@coastal.tz"]
    assert rejected.subject == "TCTA could not confirm your payment receipt"
    assert "Reason: Not in our account." in rejected.body


def test_a_renewal_receipt_notifies_tcta(api_client, sent):
    trader = TraderFactory(
        business_name="Coastal Cashew Traders Ltd", valid_until=timezone.localdate() + timedelta(days=9)
    )
    api_client.force_authenticate(trader.user)
    body = {
        "method": "BANK",
        "reference": "CRDB-1",
        "amount": 1_000_000,
        "paid_on": timezone.localdate().isoformat(),
        "file": SimpleUploadedFile("slip.pdf", b"%PDF-1.4"),
    }
    notice = sent(lambda: api_client.post("/api/payments/renewal/", body, format="multipart"))[TCTA]
    assert "for the annual membership fee" in notice.body
    assert "Renewal pending" in notice.body
    assert trader.member_id in notice.subject


def test_contact_messages_reach_tcta_with_reply_to_the_visitor(api_client, sent):
    message = {"name": "Amina", "email": "amina@example.com", "subject": "MEMBERSHIP", "message": "How do I join?"}
    notice = sent(lambda: api_client.post("/api/contact/", message, format="json"))[TCTA]
    assert notice.reply_to == ["amina@example.com"]
    assert "How do I join?" in notice.body

    # The robot trap still keeps (and sends) nothing.
    assert sent(lambda: api_client.post("/api/contact/", {**message, "website": "x"}, format="json")) == {}


def test_claims_and_member_replies_reach_tcta(api_client, sent):
    trader = TraderFactory(business_name="Coastal Cashew Traders Ltd")
    api_client.force_authenticate(trader.user)
    claim = {"type": "QUALITY_ISSUE", "description": "Grading did not match.", "details": ""}
    lodged = sent(lambda: api_client.post("/api/claims/", claim, format="json"))[TCTA]
    claim_id = lodged.subject.split()[2].rstrip(":")
    assert lodged.subject == f"New claim {claim_id}: Coastal Cashew Traders Ltd"
    assert "Grading did not match." in lodged.body

    reply = sent(lambda: api_client.post(f"/api/claims/{claim_id}/replies/", {"message": "Photos attached."}))[TCTA]
    assert reply.subject == f"Member replied on claim {claim_id}: Coastal Cashew Traders Ltd"


def test_without_a_tcta_inbox_only_the_applicant_is_emailed(api_client, sent, settings):
    settings.TCTA_NOTIFY_EMAILS = []
    assert list(sent(lambda: submit(api_client))) == ["info@coastal.tz"]
