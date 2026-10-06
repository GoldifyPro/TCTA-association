import pytest

from apps.accounts.tests.factories import DEFAULT_PASSWORD, AdminFactory, TraderFactory

pytestmark = pytest.mark.django_db

LOGIN = "/api/auth/login/"
REFRESH = "/api/auth/refresh/"
CHANGE = "/api/auth/change-password/"


def login(api_client, user, password=DEFAULT_PASSWORD):
    return api_client.post(LOGIN, {"email": user.email, "password": password}, format="json")


class TestSuspendedAndInactiveMembers:
    @pytest.mark.parametrize(
        "status, message",
        [
            ("PENDING", "Your membership has not been approved yet. Please contact TCTA."),
            ("SUSPENDED", "Your membership is suspended. Please contact TCTA."),
            ("INACTIVE", "Your membership is inactive. Please contact TCTA."),
            ("BLOCKED", "Your membership has been terminated. Please contact TCTA."),
        ],
    )
    def test_cannot_log_in_and_are_told_why(self, api_client, status, message):
        trader = TraderFactory(status=status)

        response = login(api_client, trader.user)

        assert response.status_code == 403
        assert response.json() == {"detail": message}

    def test_wrong_password_still_says_only_invalid_credentials(self, api_client):
        trader = TraderFactory(status="SUSPENDED")
        assert login(api_client, trader.user, "wrong").json() == {"detail": "Invalid email or password"}

    def test_members_suspended_while_signed_in_lose_access_and_cannot_refresh(self, api_client):
        trader = TraderFactory()
        tokens = login(api_client, trader.user).json()
        trader.status = "SUSPENDED"
        trader.save()

        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access_token']}")
        response = api_client.get("/api/traders/me/")
        assert response.status_code == 403
        assert response.json()["detail"] == "Your membership is suspended. Please contact TCTA."

        api_client.credentials()
        assert api_client.post(REFRESH, HTTP_X_TCTA_CLIENT="web").status_code == 401  # the login cookie no longer works

    def test_active_members_and_admins_are_not_blocked(self, api_client):
        assert login(api_client, TraderFactory(status="ACTIVE").user).status_code == 200
        assert login(api_client, AdminFactory()).status_code == 200


class TestChangePassword:
    def test_member_replaces_a_temporary_password(self, api_client):
        user = TraderFactory().user
        user.must_change_password = True
        user.save()
        api_client.force_authenticate(user)

        response = api_client.post(
            CHANGE, {"current_password": DEFAULT_PASSWORD, "new_password": "Mtwara-Lindi-2027"}, format="json"
        )

        assert response.status_code == 200
        assert response.json()["user"]["must_change_password"] is False
        user.refresh_from_db()
        assert user.check_password("Mtwara-Lindi-2027")
        assert not user.must_change_password

    def test_rejects_a_wrong_current_password_a_weak_or_unchanged_new_one(self, api_client):
        user = TraderFactory().user
        api_client.force_authenticate(user)

        def change(current, new):
            return api_client.post(CHANGE, {"current_password": current, "new_password": new}, format="json").json()

        assert change("wrong", "Mtwara-Lindi-2027") == {"current_password": ["Your current password is incorrect."]}
        assert "new_password" in change(DEFAULT_PASSWORD, "password")
        assert "new_password" in change(DEFAULT_PASSWORD, DEFAULT_PASSWORD)
        user.refresh_from_db()
        assert user.check_password(DEFAULT_PASSWORD)

    def test_requires_sign_in(self, api_client):
        assert api_client.post(CHANGE, {}, format="json").status_code == 401
