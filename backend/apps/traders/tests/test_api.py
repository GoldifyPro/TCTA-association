from datetime import date, timedelta

import pytest
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory, UserFactory
from apps.content.models import SiteSettings
from apps.traders.models import one_year_from

pytestmark = pytest.mark.django_db

ME_URL = "/api/traders/me/"
LIST_URL = "/api/traders/"


class TestMyProfile:
    def test_returns_the_signed_in_members_profile(self, api_client):
        trader = TraderFactory(business_name="Coastal Cashew Traders Ltd", location="Mtwara")
        api_client.force_authenticate(trader.user)

        response = api_client.get(ME_URL)

        today = timezone.localdate()
        end = one_year_from(today)
        assert response.status_code == 200
        assert response.json() == {
            "member_id": trader.member_id,
            "business_name": "Coastal Cashew Traders Ltd",
            "status": "ACTIVE",
            "season": end.year,
            "valid_until": end.isoformat(),
            "membership_state": "CURRENT",
            "renewal_opens_on": (end - timedelta(days=60)).isoformat(),
            "access_until": (end + timedelta(days=30)).isoformat(),
            "location": "Mtwara",
            "country": "Tanzania",
            "join_date": timezone.localdate().isoformat(),
            "whatsapp_group_link": None,
        }

    def test_paid_up_members_get_the_whatsapp_group_link_until_the_membership_lapses(self, api_client):
        SiteSettings.objects.update_or_create(pk=1, defaults={"members_group_link": "https://chat.whatsapp.com/AbC123"})
        current = TraderFactory()
        lapsed = TraderFactory(valid_until=timezone.localdate() - timedelta(days=31))

        api_client.force_authenticate(current.user)
        assert api_client.get(ME_URL).json()["whatsapp_group_link"] == "https://chat.whatsapp.com/AbC123"
        api_client.force_authenticate(lapsed.user)
        assert api_client.get(ME_URL).json()["whatsapp_group_link"] is None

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
        assert trader.membership_end == one_year_from(timezone.localdate())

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
            "valid_until": one_year_from(timezone.localdate()).isoformat(),
            "membership_state": "CURRENT",
            "renewal_pending": False,
        }

    def test_members_and_anonymous_users_are_refused(self, api_client):
        assert api_client.get(LIST_URL).status_code == 401
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(LIST_URL).status_code == 403
