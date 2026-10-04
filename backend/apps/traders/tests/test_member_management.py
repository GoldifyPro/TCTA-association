import csv
import io
from datetime import date

import pytest

from apps.accounts.tests.factories import AdminFactory, TraderFactory, UserFactory
from apps.claims.models import Claim
from apps.traders.models import MemberEvent

pytestmark = pytest.mark.django_db


def url(trader, suffix=""):
    return f"/api/traders/{trader.member_id}/{suffix}"


@pytest.fixture
def admin(api_client):
    user = AdminFactory(first_name="Amina", last_name="Said")
    api_client.force_authenticate(user)
    return user


@pytest.fixture
def trader():
    return TraderFactory(business_name="Coastal Cashew Traders Ltd", valid_until=date(2026, 12, 31))


class TestMemberDetail:
    def test_shows_everything_the_member_modal_needs(self, api_client, admin, trader):
        Claim.objects.create(trader=trader, type="FRAUD", description="x")
        Claim.objects.create(trader=trader, type="FRAUD", description="y", status="RESOLVED")

        body = api_client.get(url(trader)).json()

        assert body["member_id"] == trader.member_id
        assert body["email"] == trader.user.email
        assert body["valid_until"] == "2026-12-31"
        assert body["last_login"] is None
        assert body["claims"] == {"total": 2, "open": 1}
        assert body["history"] == []

    def test_admin_edits_details_and_email_changes_the_login(self, api_client, admin, trader):
        response = api_client.patch(
            url(trader), {"business_name": "Coastal Cashew Ltd", "phone": "+255 700 000 000", "email": "New@Coastal.tz"}
        )

        assert response.status_code == 200
        trader.refresh_from_db()
        assert (trader.business_name, trader.business_phone, trader.user.email) == (
            "Coastal Cashew Ltd",
            "+255 700 000 000",
            "new@coastal.tz",
        )
        assert response.json()["history"] == []  # routine edits are not logged

    def test_refuses_an_email_another_account_uses(self, api_client, admin, trader):
        UserFactory(email="taken@example.com")
        response = api_client.patch(url(trader), {"email": "TAKEN@example.com"})
        assert response.json() == {"email": ["An account with this email already exists."]}

    def test_status_and_validity_changes_are_recorded_with_who_and_when(self, api_client, admin, trader):
        body = api_client.patch(url(trader), {"status": "SUSPENDED", "valid_until": "2027-12-31"}).json()

        assert body["status"] == "SUSPENDED"
        assert body["valid_until"] == "2027-12-31"
        assert [(e["author"], e["field"], e["old_value"], e["new_value"]) for e in body["history"]] == [
            ("Amina Said", "STATUS", "ACTIVE", "SUSPENDED"),
            ("Amina Said", "VALID_UNTIL", "2026-12-31", "2027-12-31"),
        ]

    def test_saving_unchanged_values_records_nothing(self, api_client, admin, trader):
        api_client.patch(url(trader), {"status": "ACTIVE", "valid_until": "2026-12-31"})
        assert not MemberEvent.objects.exists()

    def test_only_admins(self, api_client, trader):
        api_client.force_authenticate(trader.user)
        assert api_client.get(url(trader)).status_code == 403
        assert api_client.patch(url(trader), {"status": "ACTIVE"}).status_code == 403


class TestBlocking:
    def test_blocking_needs_a_reason_which_goes_into_the_history(self, api_client, admin, trader):
        refused = api_client.patch(url(trader), {"status": "BLOCKED", "block_reason": "  "})
        assert refused.json() == {"block_reason": ["Give a reason for blocking this member."]}

        body = api_client.patch(url(trader), {"status": "BLOCKED", "block_reason": "Forged certificates."}).json()

        assert body["status"] == "BLOCKED"
        (entry,) = body["history"]
        assert (entry["old_value"], entry["new_value"], entry["reason"]) == (
            "ACTIVE",
            "BLOCKED",
            "Forged certificates.",
        )
        assert "block_reason" not in body

    def test_a_blocked_member_cannot_be_reinstated_from_the_dashboard(self, api_client, admin, trader):
        trader.status = "BLOCKED"
        trader.save()

        response = api_client.patch(url(trader), {"status": "ACTIVE"})

        assert response.status_code == 400
        assert "ask IT" in response.json()["status"][0]
        trader.refresh_from_db()
        assert trader.status == "BLOCKED"
        # Their contact details can still be corrected.
        assert api_client.patch(url(trader), {"phone": "+255 711 000 000"}).status_code == 200

    def test_it_can_reverse_a_block_in_django_admin_and_it_is_recorded(self, client, trader):
        from django.urls import reverse

        staff = AdminFactory(is_staff=True, is_superuser=True)
        client.force_login(staff)
        trader.status = "BLOCKED"
        trader.save()
        form = {
            "email": trader.user.email,
            "business_name": trader.business_name,
            "contact_person": trader.contact_person,
            "business_phone": trader.business_phone,
            "business_address": "",
            "location": trader.location,
            "region": "",
            "country": "Tanzania",
            "status": "ACTIVE",
            "valid_until": "2026-12-31",
        }

        response = client.post(reverse("admin:traders_trader_change", args=[trader.pk]), form)

        assert response.status_code == 302
        event = trader.events.get()
        assert (event.author, event.old_value, event.new_value) == (staff, "BLOCKED", "ACTIVE")


class TestResetPassword:
    def test_gives_a_temporary_password_once_and_signs_the_member_out(self, api_client, admin, trader):
        old_session = api_client.post(
            "/api/auth/login/", {"email": trader.user.email, "password": "Korosho-2026!"}, format="json"
        ).json()
        api_client.force_authenticate(admin)

        response = api_client.post(url(trader, "reset-password/"))

        password = response.json()["temporary_password"]
        assert len(password) == 14 and password.count("-") == 2
        trader.user.refresh_from_db()
        assert trader.user.check_password(password)
        assert trader.user.must_change_password
        refreshed = api_client.post(
            "/api/auth/refresh/", {"refresh_token": old_session["refresh_token"]}, format="json"
        )
        assert refreshed.status_code == 401
        assert trader.events.get().field == "PASSWORD"

    def test_only_admins(self, api_client, trader):
        api_client.force_authenticate(trader.user)
        assert api_client.post(url(trader, "reset-password/")).status_code == 403


class TestExport:
    def test_exports_every_member_as_csv_for_excel(self, api_client, admin, trader):
        TraderFactory(business_name="=HYPERLINK(evil)")

        response = api_client.get("/api/traders/export/")

        assert response["Content-Type"] == "text/csv; charset=utf-8"
        assert response["Content-Disposition"].startswith('attachment; filename="tcta-members-')
        rows = list(csv.reader(io.StringIO(response.content.decode("utf-8-sig"))))
        assert rows[0][:3] == ["Member ID", "Business name", "Contact person"]
        assert {row[1] for row in rows[1:]} == {"Coastal Cashew Traders Ltd", "'=HYPERLINK(evil)"}

    def test_only_admins(self, api_client, trader):
        api_client.force_authenticate(trader.user)
        assert api_client.get("/api/traders/export/").status_code == 403
