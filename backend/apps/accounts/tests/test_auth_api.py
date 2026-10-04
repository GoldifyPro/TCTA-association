import pytest
from django.urls import reverse
from rest_framework_simplejwt.tokens import AccessToken

from apps.traders.models import Trader

from .factories import DEFAULT_PASSWORD, AdminFactory, UserFactory

pytestmark = pytest.mark.django_db

LOGIN = reverse("accounts:login")
REFRESH = reverse("accounts:refresh")
LOGOUT = reverse("accounts:logout")


def login(client, email, password=DEFAULT_PASSWORD):
    return client.post(LOGIN, {"email": email, "password": password}, format="json")


class TestLogin:
    def test_returns_the_session_shape_the_frontend_expects(self, api_client):
        user = UserFactory(email="member@example.com", first_name="Asha", last_name="Juma")

        response = login(api_client, "member@example.com")

        assert response.status_code == 200
        body = response.json()
        assert set(body) == {"user", "access_token", "refresh_token"}
        assert body["user"] == {
            "email": "member@example.com",
            "name": "Asha Juma",
            "role": "MEMBER",
            "must_change_password": False,
        }
        assert AccessToken(body["access_token"])["user_id"] == str(user.id)

    def test_member_name_is_the_trader_business_name(self, api_client):
        user = UserFactory(email="coastal@example.com")
        Trader.objects.create(
            user=user,
            business_name="Coastal Cashew Traders Ltd",
            member_id="TCTA-MEM-2026-00025",
            contact_person="Ahmed Hassan",
            business_phone="+255 654 321 098",
            location="Mtwara",
            status="ACTIVE",
        )

        response = login(api_client, "coastal@example.com")

        assert response.json()["user"]["name"] == "Coastal Cashew Traders Ltd"

    def test_admin_role_is_reported(self, api_client):
        AdminFactory(email="admin@tcta.or.tz")
        assert login(api_client, "admin@tcta.or.tz").json()["user"]["role"] == "ADMIN"

    def test_email_is_case_and_space_insensitive(self, api_client):
        UserFactory(email="member@example.com")
        assert login(api_client, "  Member@Example.COM ").status_code == 200

    @pytest.mark.parametrize(
        "email,password", [("member@example.com", "wrong"), ("nobody@example.com", DEFAULT_PASSWORD)]
    )
    def test_bad_credentials_get_one_generic_401(self, api_client, email, password):
        UserFactory(email="member@example.com")

        response = login(api_client, email, password)

        assert response.status_code == 401
        assert response.json() == {"detail": "Invalid email or password"}

    def test_inactive_users_cannot_log_in(self, api_client):
        UserFactory(email="gone@example.com", is_active=False)
        assert login(api_client, "gone@example.com").status_code == 401

    def test_missing_fields_return_field_errors(self, api_client):
        response = api_client.post(LOGIN, {"email": "not-an-email"}, format="json")

        assert response.status_code == 400
        assert set(response.json()) == {"email", "password"}

    def test_a_stale_authorization_header_does_not_block_login(self, api_client):
        UserFactory(email="member@example.com")
        api_client.credentials(HTTP_AUTHORIZATION="Bearer expired.or.garbage")
        assert login(api_client, "member@example.com").status_code == 200

    def test_records_last_login(self, api_client):
        user = UserFactory(email="member@example.com")
        login(api_client, "member@example.com")
        user.refresh_from_db()
        assert user.last_login is not None

    def test_is_rate_limited(self, api_client):
        UserFactory(email="member@example.com")
        statuses = [login(api_client, "member@example.com", "wrong").status_code for _ in range(6)]
        assert statuses[:5] == [401] * 5
        assert statuses[5] == 429


class TestRefresh:
    def test_rotates_tokens_and_blacklists_the_old_refresh_token(self, api_client):
        UserFactory(email="member@example.com")
        old_refresh = login(api_client, "member@example.com").json()["refresh_token"]

        response = api_client.post(REFRESH, {"refresh_token": old_refresh}, format="json")

        assert response.status_code == 200
        body = response.json()
        assert set(body) == {"access_token", "refresh_token"}
        assert body["refresh_token"] != old_refresh
        reused = api_client.post(REFRESH, {"refresh_token": old_refresh}, format="json")
        assert reused.status_code == 401

    def test_rejects_an_invalid_token(self, api_client):
        response = api_client.post(REFRESH, {"refresh_token": "garbage"}, format="json")
        assert response.status_code == 401
        assert "detail" in response.json()

    def test_requires_the_token(self, api_client):
        assert api_client.post(REFRESH, {}, format="json").status_code == 400


class TestLogout:
    def test_invalidates_the_refresh_token(self, api_client):
        UserFactory(email="member@example.com")
        refresh = login(api_client, "member@example.com").json()["refresh_token"]

        assert api_client.post(LOGOUT, {"refresh_token": refresh}, format="json").status_code == 204
        assert api_client.post(REFRESH, {"refresh_token": refresh}, format="json").status_code == 401

    @pytest.mark.parametrize("body", [{"refresh_token": "garbage"}, {}])
    def test_always_answers_204(self, api_client, body):
        assert api_client.post(LOGOUT, body, format="json").status_code == 204
