from datetime import date, timedelta

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.claims.models import Claim
from apps.payments.models import Payment, Receipt
from apps.traders.models import one_year_from

pytestmark = pytest.mark.django_db

RENEWAL_URL = "/api/payments/renewal/"


def ends_in(days: int) -> date:
    return timezone.localdate() + timedelta(days=days)


def receipt_form(**overrides):
    return {
        "method": "MPESA",
        "reference": "QK7H2M9XPL",
        "amount": 1_000_000,
        "paid_on": timezone.localdate().isoformat(),
        "file": SimpleUploadedFile("receipt.pdf", b"%PDF-1.4 receipt"),
        **overrides,
    }


def upload(api_client, trader, **overrides):
    api_client.force_authenticate(trader.user)
    return api_client.post(RENEWAL_URL, receipt_form(**overrides), format="multipart")


def review(api_client, trader, receipt_id, decision, **body):
    api_client.force_authenticate(AdminFactory())
    return api_client.post(f"/api/traders/{trader.member_id}/renewals/{receipt_id}/{decision}/", body, format="json")


def test_a_membership_year_is_a_full_year():
    assert one_year_from(date(2026, 3, 10)) == date(2027, 3, 9)
    assert one_year_from(date(2026, 1, 1)) == date(2026, 12, 31)
    assert one_year_from(date(2028, 2, 29)) == date(2029, 2, 28)


def test_new_members_get_a_year_from_approval():
    trader = TraderFactory(status="ACTIVE")
    assert trader.valid_until == one_year_from(timezone.localdate())


@pytest.mark.parametrize(
    ("days_left", "state"),
    [(61, "CURRENT"), (60, "RENEWAL_DUE"), (0, "RENEWAL_DUE"), (-1, "GRACE"), (-30, "GRACE"), (-31, "LAPSED")],
)
def test_membership_state_follows_the_end_date(days_left, state):
    assert TraderFactory(valid_until=ends_in(days_left)).membership_state == state


def test_renewal_opens_sixty_days_before_the_end(api_client):
    trader = TraderFactory(valid_until=ends_in(90))
    response = upload(api_client, trader)
    assert response.status_code == 400
    assert response.json()["detail"].startswith("Renewal opens on")

    status = api_client.get(RENEWAL_URL).json()
    assert status["state"] == "CURRENT"
    assert status["can_upload"] is False
    assert status["annual_fee"] == 1_000_000


def test_an_early_renewal_adds_a_year_to_the_current_end(api_client):
    end = ends_in(20)
    trader = TraderFactory(valid_until=end)
    response = upload(api_client, trader)
    assert response.status_code == 201
    body = response.json()
    assert body["state"] == "RENEWAL_DUE"
    assert body["can_upload"] is False  # one receipt at a time
    assert body["receipts"][0]["status"] == "SUBMITTED"
    assert body["renews_until"] == one_year_from(end + timedelta(days=1)).isoformat()
    assert upload(api_client, trader, reference="OTHER").status_code == 400

    detail = review(api_client, trader, body["receipts"][0]["id"], "confirm").json()

    new_end = one_year_from(end + timedelta(days=1))
    assert detail["valid_until"] == new_end.isoformat()
    assert detail["membership_state"] == "CURRENT"
    assert detail["renewal_receipts"][0]["status"] == "CONFIRMED"
    assert detail["renewal_receipts"][0]["valid_until"] == new_end.isoformat()
    assert detail["history"][-1]["field"] == "VALID_UNTIL"
    assert detail["history"][-1]["reason"].startswith("Annual fee TCTA-PAY-")
    payment = Payment.objects.get(trader=trader)
    assert (payment.type, payment.amount, payment.valid_until) == ("ANNUAL_FEE", 1_000_000, new_end)


def test_a_late_renewal_starts_from_the_payment(api_client):
    trader = TraderFactory(valid_until=ends_in(-45))
    paid = timezone.localdate() - timedelta(days=2)
    receipt_id = upload(api_client, trader, paid_on=paid.isoformat()).json()["receipts"][0]["id"]
    detail = review(api_client, trader, receipt_id, "confirm").json()
    assert detail["valid_until"] == one_year_from(paid).isoformat()


def test_a_rejected_receipt_shows_the_reason_and_can_be_replaced(api_client):
    trader = TraderFactory(valid_until=ends_in(10))
    receipt_id = upload(api_client, trader).json()["receipts"][0]["id"]

    assert review(api_client, trader, receipt_id, "reject").status_code == 400
    review(api_client, trader, receipt_id, "reject", reason="No such payment in our account.")
    assert review(api_client, trader, receipt_id, "confirm").status_code == 400  # already dealt with

    api_client.force_authenticate(trader.user)
    status = api_client.get(RENEWAL_URL).json()
    assert status["receipts"][0]["rejection_reason"] == "No such payment in our account."
    assert status["can_upload"] is True
    trader.refresh_from_db()
    assert trader.valid_until == ends_in(10)


def test_admins_can_record_a_payment_made_at_the_office(api_client):
    trader = TraderFactory(valid_until=ends_in(-5))
    api_client.force_authenticate(AdminFactory())
    form = {"method": "BANK", "reference": "CRDB-001", "amount": 1_000_000, "paid_on": timezone.localdate()}
    response = api_client.post(f"/api/traders/{trader.member_id}/renewals/", form, format="multipart")
    assert response.status_code == 201
    assert response.json()["valid_until"] == one_year_from(timezone.localdate()).isoformat()
    assert response.json()["renewal_receipts"][0]["name"] == ""

    future = {**form, "reference": "X", "paid_on": timezone.localdate() + timedelta(days=1)}
    assert api_client.post(f"/api/traders/{trader.member_id}/renewals/", future, format="multipart").status_code == 400


def test_the_admin_list_shows_who_is_waiting(api_client):
    waiting = TraderFactory(valid_until=ends_in(5))
    TraderFactory()
    upload(api_client, waiting)
    api_client.force_authenticate(AdminFactory())
    rows = {row["member_id"]: row for row in api_client.get("/api/traders/").json()}
    assert rows[waiting.member_id]["renewal_pending"] is True
    assert rows[waiting.member_id]["membership_state"] == "RENEWAL_DUE"
    assert sum(row["renewal_pending"] for row in rows.values()) == 1


def test_after_the_grace_period_only_payments_and_account_stay_open(api_client):
    trader = TraderFactory(valid_until=ends_in(-31))
    Claim.objects.create(trader=trader, type=Claim.Type.FRAUD, description="x")
    api_client.force_authenticate(trader.user)

    refused = api_client.get("/api/claims/mine/")
    assert refused.status_code == 403
    assert "Renew it on the Payments page" in refused.json()["detail"]
    assert api_client.get("/api/auctions/upcoming/").status_code == 403
    for open_url in ("/api/traders/me/", "/api/payments/mine/", RENEWAL_URL):
        assert api_client.get(open_url).status_code == 200, open_url
    assert upload(api_client, trader).status_code == 201


def test_grace_period_members_keep_full_access(api_client):
    trader = TraderFactory(valid_until=ends_in(-10))
    api_client.force_authenticate(trader.user)
    assert api_client.get("/api/claims/mine/").status_code == 200


def test_renewal_is_for_members_only(api_client):
    assert api_client.get(RENEWAL_URL).status_code == 401
    api_client.force_authenticate(AdminFactory())
    assert api_client.get(RENEWAL_URL).status_code == 403
    receipt = Receipt.objects.create(
        trader=TraderFactory(valid_until=ends_in(5)), method="MPESA", reference="R", amount=1, paid_on=date(2026, 1, 1)
    )
    other = TraderFactory()
    assert review(api_client, other, receipt.id, "confirm").status_code == 404
