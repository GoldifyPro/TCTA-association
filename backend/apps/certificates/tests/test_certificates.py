"""Certificates: issued by the system, listed to the member, checked publicly on the Verify page."""

from datetime import timedelta

import pytest
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.certificates.issue import ensure_certificates
from apps.certificates.models import Certificate
from apps.payments.tests.test_renewals import ends_in, review, upload
from apps.traders.models import one_year_from

pytestmark = pytest.mark.django_db

MINE = "/api/certificates/mine/"


def verify(api_client, number):
    return api_client.get(f"/api/certificates/verify/{number}/")


def test_a_member_gets_both_certificates_the_first_time_they_look(api_client):
    trader = TraderFactory(business_name="Coastal Cashew Traders Ltd")
    api_client.force_authenticate(trader.user)

    body = api_client.get(MINE).json()

    year = timezone.localdate().year
    assert sorted((c["kind"], c["number"]) for c in body) == [
        ("CLEARANCE", f"TCTA-CERT-{year}-00002"),
        ("MEMBERSHIP", f"TCTA-CERT-{year}-00001"),
    ]
    clearance = next(c for c in body if c["kind"] == "CLEARANCE")
    assert clearance == {
        "number": f"TCTA-CERT-{year}-00002",
        "kind": "CLEARANCE",
        "business_name": "Coastal Cashew Traders Ltd",
        "member_id": trader.member_id,
        "member_since": trader.approval_date.isoformat(),
        "issued_on": timezone.localdate().isoformat(),
        "valid_until": trader.valid_until.isoformat(),
        "valid": True,
        "invalid_reason": "",
    }
    # Looking again issues nothing new.
    assert len(api_client.get(MINE).json()) == 2


def test_a_confirmed_renewal_issues_the_next_years_clearance(api_client):
    end = ends_in(20)
    trader = TraderFactory(valid_until=end)
    ensure_certificates(trader)
    receipt_id = upload(api_client, trader).json()["receipts"][0]["id"]

    review(api_client, trader, receipt_id, "confirm")

    clearances = trader.certificates.filter(kind="CLEARANCE").order_by("valid_until")
    assert [c.valid_until for c in clearances] == [end, one_year_from(end + timedelta(days=1))]
    assert trader.certificates.filter(kind="MEMBERSHIP").count() == 1


def test_anyone_can_verify_a_certificate_without_signing_in(api_client):
    trader = TraderFactory(business_name="Coastal Cashew Traders Ltd")
    ensure_certificates(trader)
    number = trader.certificates.get(kind="MEMBERSHIP").number

    body = verify(api_client, number.lower()).json()

    assert (body["number"], body["business_name"], body["valid"]) == (number, "Coastal Cashew Traders Ltd", True)
    assert verify(api_client, "TCTA-CERT-2026-99999").status_code == 404


@pytest.mark.parametrize(
    ("status", "reason"),
    [
        ("SUSPENDED", "The membership is suspended."),
        ("BLOCKED", "The member has been expelled from TCTA."),
        ("INACTIVE", "The membership is not active."),
    ],
)
def test_certificates_stop_being_valid_with_the_membership(api_client, status, reason):
    trader = TraderFactory()
    ensure_certificates(trader)
    trader.status = status
    trader.save()

    for certificate in trader.certificates.all():
        body = verify(api_client, certificate.number).json()
        assert (body["valid"], body["invalid_reason"]) == (False, reason)


def test_an_old_clearance_expires_while_the_membership_certificate_follows_the_member(api_client):
    trader = TraderFactory(valid_until=ends_in(10))
    ensure_certificates(trader)
    old = trader.certificates.get(kind="CLEARANCE")
    old.valid_until = timezone.localdate() - timedelta(days=1)
    old.save()

    body = verify(api_client, old.number).json()
    membership = verify(api_client, trader.certificates.get(kind="MEMBERSHIP").number).json()

    assert body["valid"] is False and body["invalid_reason"].startswith("This clearance expired on ")
    assert membership["valid"] is True


def test_no_certificates_for_members_who_are_not_active():
    trader = TraderFactory(status="PENDING")
    ensure_certificates(trader)
    assert not Certificate.objects.exists()


def test_my_certificates_is_for_members(api_client):
    assert api_client.get(MINE).status_code == 401
    api_client.force_authenticate(AdminFactory())
    assert api_client.get(MINE).status_code == 403


def test_admins_see_a_members_certificates_with_their_validity(api_client):
    trader = TraderFactory()
    api_client.force_authenticate(AdminFactory())

    body = api_client.get(f"/api/traders/{trader.member_id}/").json()

    assert sorted(c["kind"] for c in body["certificates"]) == ["CLEARANCE", "MEMBERSHIP"]
    assert all(c["valid"] for c in body["certificates"])
