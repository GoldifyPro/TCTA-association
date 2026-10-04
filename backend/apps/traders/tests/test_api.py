from datetime import date

import pytest
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory, UserFactory

pytestmark = pytest.mark.django_db

ME_URL = "/api/traders/me/"
LIST_URL = "/api/traders/"


class TestMyProfile:
    def test_returns_the_signed_in_members_profile(self, api_client):
        trader = TraderFactory(business_name="Coastal Cashew Traders Ltd", location="Mtwara")
        api_client.force_authenticate(trader.user)

        response = api_client.get(ME_URL)

        year = timezone.localdate().year
        assert response.status_code == 200
        assert response.json() == {
            "member_id": trader.member_id,
            "business_name": "Coastal Cashew Traders Ltd",
            "status": "ACTIVE",
            "season": year,
            "valid_until": f"{year}-12-31",
            "location": "Mtwara",
            "country": "Tanzania",
            "join_date": timezone.localdate().isoformat(),
        }

    def test_admin_set_expiry_sets_the_season(self, api_client):
        trader = TraderFactory(valid_until=date(2027, 12, 31))
        api_client.force_authenticate(trader.user)

        body = api_client.get(ME_URL).json()

        assert (body["season"], body["valid_until"]) == (2027, "2027-12-31")

    def test_pending_member_has_no_saved_expiry_and_no_access(self, api_client):
        trader = TraderFactory(status="PENDING")
        api_client.force_authenticate(trader.user)

        assert api_client.get(ME_URL).status_code == 403
        trader.refresh_from_db()
        assert trader.valid_until is None and trader.approval_date is None
        assert trader.membership_end.isoformat() == f"{timezone.localdate().year}-12-31"

    def test_member_account_without_a_profile_gets_404(self, api_client):
        api_client.force_authenticate(UserFactory())
        assert api_client.get(ME_URL).status_code == 404

    def test_admins_and_anonymous_users_are_refused(self, api_client):
        assert api_client.get(ME_URL).status_code == 401
        api_client.force_authenticate(AdminFactory())
        assert api_client.get(ME_URL).status_code == 403


class TestTraderList:
    def test_admin_sees_every_trader_newest_first_unpaginated(self, api_client):
        older = TraderFactory()
        newer = TraderFactory(business_phone="+255 765 432 109", status="PENDING")
        api_client.force_authenticate(AdminFactory())

        response = api_client.get(LIST_URL)

        assert response.status_code == 200
        assert [row["member_id"] for row in response.json()] == [newer.member_id, older.member_id]
        assert response.json()[0] == {
            "member_id": newer.member_id,
            "business_name": newer.business_name,
            "contact_person": "Ahmed Hassan",
            "phone": "+255 765 432 109",
            "location": "Mtwara",
            "status": "PENDING",
            "join_date": timezone.localdate().isoformat(),
            "valid_until": f"{timezone.localdate().year}-12-31",
        }

    def test_members_and_anonymous_users_are_refused(self, api_client):
        assert api_client.get(LIST_URL).status_code == 401
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(LIST_URL).status_code == 403
