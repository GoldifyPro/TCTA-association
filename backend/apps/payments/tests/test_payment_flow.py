import json
from itertools import count

import pytest
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.models import User
from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import SiteSettings
from apps.payments.models import Payment, PaymentSettings, Receipt
from apps.traders.models import Application

pytestmark = pytest.mark.django_db

APPS = "/api/traders/applications/"
EMAIL = "info@coastal.tz"


_uploads = count()


def pdf(name="receipt.pdf"):
    return SimpleUploadedFile(name, b"%PDF-1.4 receipt " + str(next(_uploads)).encode())


@pytest.fixture
def admin():
    return AdminFactory(first_name="Amina", last_name="Said")


@pytest.fixture
def approved(api_client, admin):
    """An application that has been reviewed and approved, waiting for payment."""
    body = {
        "company_name": "Coastal Cashew Traders Ltd",
        "brela_number": "BRELA-123",
        "tin_number": "TIN-456",
        "location": "Mtwara",
        "contact_phone": "+255 654 321 098",
        "contact_email": EMAIL,
        "directors": json.dumps([{"name": "Ahmed Hassan", "contact": "+255 700 000 001"}]),
        **{f"doc_{key}": pdf(f"{key}.pdf") for key in ("cert", "tin", "license", "dir_id")},
    }
    application_id = api_client.post(APPS, body, format="multipart").json()["application_id"]
    api_client.force_authenticate(admin)
    for document in Application.objects.get().documents.all():
        api_client.post(f"{APPS}{application_id}/documents/{document.id}/check/", {"checked": True})
    api_client.post(f"{APPS}{application_id}/approve/")
    api_client.force_authenticate(None)
    return application_id


def upload_receipt(api_client, application_id, **overrides):
    body = {
        "email": EMAIL,
        "application_id": application_id,
        "method": "BANK",
        "reference": "CRDB-778812",
        "amount": 3_000_000,
        "paid_on": "2026-10-02",
        "file": pdf(),
        **overrides,
    }
    return api_client.post(f"{APPS}receipts/", {k: v for k, v in body.items() if v is not None}, format="multipart")


class TestPaymentSettings:
    def test_anyone_can_read_the_fees_and_account_details(self, api_client):
        body = api_client.get("/api/payments/settings/").json()

        assert (body["registration_fee"], body["annual_fee"], body["joining_total"]) == (
            2_000_000,
            1_000_000,
            3_000_000,
        )

    def test_only_admins_edit_them(self, api_client, admin):
        assert api_client.patch("/api/payments/settings/", {"bank_name": "CRDB"}).status_code == 401
        api_client.force_authenticate(admin)

        body = api_client.patch("/api/payments/settings/", {"bank_name": "CRDB", "account_number": "0150 123"}).json()

        assert (body["bank_name"], body["account_number"]) == ("CRDB", "0150 123")
        assert PaymentSettings.current().updated_by == admin


class TestReceipts:
    def test_an_approved_applicant_uploads_a_receipt_and_sees_it_in_their_status(self, api_client, approved):
        response = upload_receipt(api_client, approved)

        assert response.status_code == 201
        body = response.json()
        assert body["amount_due"] == 3_000_000
        (receipt,) = body["receipts"]
        assert (receipt["method"], receipt["reference"], receipt["status"]) == ("BANK", "CRDB-778812", "SUBMITTED")

        status = api_client.post(f"{APPS}status/", {"email": EMAIL, "application_id": approved}).json()
        assert status["receipts"][0]["reference"] == "CRDB-778812"

    def test_needs_the_right_email_an_approved_application_and_a_valid_file(self, api_client, approved):
        assert upload_receipt(api_client, approved, email="x@y.tz").status_code == 404
        assert upload_receipt(api_client, approved, file=None).json() == {
            "file": ["Attach a photo or PDF of the receipt."]
        }
        bad = upload_receipt(api_client, approved, file=SimpleUploadedFile("r.exe", b"x"))
        assert bad.json() == {"file": ["r.exe: only PDF, JPEG and PNG files can be attached."]}
        assert upload_receipt(api_client, approved, amount=0).status_code == 400

        Application.objects.update(status="SUBMITTED")
        refused = upload_receipt(api_client, approved).json()
        assert refused == {"detail": "Receipts can only be uploaded once the application is approved."}

    def test_admin_sees_receipts_and_a_warning_for_a_reused_reference(self, api_client, admin, approved):
        upload_receipt(api_client, approved)
        upload_receipt(api_client, approved, amount=1)
        api_client.force_authenticate(admin)

        detail = api_client.get(f"{APPS}{approved}/").json()

        assert [r["duplicate_reference"] for r in detail["receipts"]] == [True, True]
        assert detail["amount_confirmed"] == 0
        assert api_client.get(APPS).json()[0]["receipts_pending"] == 2

    def test_rejecting_needs_a_reason_the_applicant_sees(self, api_client, admin, approved):
        receipt_id = upload_receipt(api_client, approved).json()["receipts"][0]["id"]
        api_client.force_authenticate(admin)
        reject = f"{APPS}{approved}/receipts/{receipt_id}/reject/"
        assert api_client.post(reject, {"reason": ""}).status_code == 400

        api_client.post(reject, {"reason": "No payment with this reference reached our account."})

        api_client.force_authenticate(None)
        receipt = api_client.post(f"{APPS}status/", {"email": EMAIL, "application_id": approved}).json()["receipts"][0]
        assert receipt["status"] == "REJECTED"
        assert receipt["rejection_reason"] == "No payment with this reference reached our account."

    def test_admins_open_receipts(self, api_client, admin, approved):
        receipt_id = upload_receipt(api_client, approved).json()["receipts"][0]["id"]
        url = f"{APPS}receipts/{receipt_id}/"
        assert api_client.get(url).status_code == 401
        api_client.force_authenticate(admin)
        assert api_client.get(url)["Content-Type"] == "application/pdf"


class TestActivation:
    def confirm(self, api_client, admin, approved, **receipt):
        receipt_id = upload_receipt(api_client, approved, **receipt).json()["receipts"][-1]["id"]
        api_client.force_authenticate(admin)
        response = api_client.post(f"{APPS}{approved}/receipts/{receipt_id}/confirm/")
        api_client.force_authenticate(None)
        return response

    def test_needs_the_full_amount_confirmed(self, api_client, admin, approved):
        self.confirm(api_client, admin, approved, amount=2_000_000, reference="A1")
        api_client.force_authenticate(admin)

        refused = api_client.post(f"{APPS}{approved}/activate/")

        assert refused.json() == {"detail": "Confirm payments of at least TZS 3,000,000 first."}

    def test_paying_in_parts_then_activating_creates_the_member(
        self, api_client, admin, approved, django_capture_on_commit_callbacks
    ):
        self.confirm(api_client, admin, approved, amount=2_000_000, reference="A1", paid_on="2026-10-01")
        self.confirm(api_client, admin, approved, amount=1_000_000, reference="A2", paid_on="2026-10-03")
        api_client.force_authenticate(admin)

        with django_capture_on_commit_callbacks(execute=True):
            body = api_client.post(f"{APPS}{approved}/activate/").json()

        welcome = mail.outbox[-1]
        assert welcome.to == [EMAIL]
        assert welcome.subject == "Welcome to TCTA: your membership is active"
        assert body["member_id"] in welcome.body
        assert "/reset-password?uid=" in welcome.body
        assert "WhatsApp" not in welcome.body  # no group link set

        assert body["application"]["status"] == "ACTIVATED"
        assert body["application"]["member_id"] == body["member_id"]
        row = api_client.get(APPS).json()[0]
        assert (row["member_id"], row["activated_on"]) == (body["member_id"], timezone.localdate().isoformat())
        user = User.objects.get(email=EMAIL)
        assert user.check_password(body["temporary_password"])
        assert user.must_change_password
        trader = user.trader_profile
        assert (trader.status, trader.business_name, trader.tin_number, trader.contact_person) == (
            "ACTIVE",
            "Coastal Cashew Traders Ltd",
            "TIN-456",
            "Ahmed Hassan",
        )
        assert sorted(trader.certificates.values_list("kind", flat=True)) == ["CLEARANCE", "MEMBERSHIP"]
        assert sorted(Payment.objects.values_list("type", "amount")) == [
            ("ANNUAL_FEE", 1_000_000),
            ("REGISTRATION_FEE", 2_000_000),
        ]

    def test_the_welcome_email_invites_to_the_whatsapp_group(
        self, api_client, admin, approved, django_capture_on_commit_callbacks
    ):
        SiteSettings.objects.update_or_create(pk=1, defaults={"members_group_link": "https://chat.whatsapp.com/AbC123"})
        self.confirm(api_client, admin, approved)
        api_client.force_authenticate(admin)

        with django_capture_on_commit_callbacks(execute=True):
            api_client.post(f"{APPS}{approved}/activate/")

        assert "WhatsApp group:\nhttps://chat.whatsapp.com/AbC123" in mail.outbox[-1].body

    def test_the_new_member_sees_their_payments_and_documents(self, api_client, admin, approved):
        self.confirm(api_client, admin, approved)
        api_client.force_authenticate(admin)
        api_client.post(f"{APPS}{approved}/activate/")
        member = User.objects.get(email=EMAIL)
        api_client.force_authenticate(member)

        payments = api_client.get("/api/payments/mine/").json()
        documents = api_client.get("/api/traders/me/documents/").json()

        assert {p["type"] for p in payments} == {"REGISTRATION_FEE", "ANNUAL_FEE"}
        assert all(p["status"] == "SUCCESS" and p["paid_at"] == "2026-10-02" for p in payments)
        assert [(d["name"], d["status"]) for d in documents][:2] == [
            ("Certificate of Registration", "UPLOADED"),
            ("TIN Certificate", "UPLOADED"),
        ]
        file = api_client.get(f"/api/traders/me/documents/{documents[0]['id']}/")
        assert file["Content-Type"] == "application/pdf"
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(f"/api/traders/me/documents/{documents[0]['id']}/").status_code == 404

    def test_receipts_cannot_be_reviewed_twice_or_after_activation(self, api_client, admin, approved):
        response = self.confirm(api_client, admin, approved)
        receipt_id = response.json()["receipts"][0]["id"]
        api_client.force_authenticate(admin)

        again = api_client.post(f"{APPS}{approved}/receipts/{receipt_id}/reject/", {"reason": "x"})

        assert again.json() == {"detail": "This receipt has already been dealt with."}
        assert Receipt.objects.get().status == "CONFIRMED"
