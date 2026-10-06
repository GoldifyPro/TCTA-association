import pytest
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from apps.accounts.tests.factories import DEFAULT_PASSWORD, AdminFactory, TraderFactory

pytestmark = pytest.mark.django_db

STAFF = "/api/staff/"


@pytest.fixture
def admin(api_client):
    user = AdminFactory(first_name="Juma", last_name="Ali")
    api_client.force_authenticate(user)
    return user


def test_admins_list_staff_but_not_members(api_client, admin):
    TraderFactory()
    rows = api_client.get(STAFF).json()
    assert [r["email"] for r in rows] == [admin.email]
    assert rows[0]["name"] == "Juma Ali"
    assert rows[0]["staff_role"] == "ADMIN"
    assert rows[0]["status"] == "ACTIVE"
    assert rows[0]["is_you"] is True


def test_adding_staff_gives_a_temporary_password_and_full_access(api_client, admin):
    body = {"first_name": " Neema ", "last_name": "Juma", "email": "Neema@TCTA.co.tz", "staff_role": "EDITOR"}
    response = api_client.post(STAFF, body, format="json")
    assert response.status_code == 201
    data = response.json()
    assert data["staff"]["email"] == "neema@tcta.co.tz"
    assert data["staff"]["staff_role"] == "EDITOR"

    user = User.objects.get(email="neema@tcta.co.tz")
    assert user.role == User.Role.ADMIN
    assert user.must_change_password is True
    assert user.check_password(data["temporary_password"])
    assert not user.is_staff  # no Django admin access

    login = api_client.post(
        "/api/auth/login/", {"email": "neema@tcta.co.tz", "password": data["temporary_password"]}, format="json"
    )
    assert login.status_code == 200
    assert login.json()["user"]["role"] == "ADMIN"


def test_emails_must_be_unique(api_client, admin):
    TraderFactory(user__email="trader@example.com")
    body = {"first_name": "X", "email": "TRADER@example.com"}
    assert "already uses this email" in str(api_client.post(STAFF, body, format="json").json())


def test_revoking_access_signs_the_person_out(api_client, admin):
    other = AdminFactory()
    token = RefreshToken.for_user(other)
    detail = f"{STAFF}{other.id}/"

    revoked = api_client.patch(detail, {"is_active": False}, format="json").json()
    assert revoked["status"] == "REVOKED"
    assert BlacklistedToken.objects.filter(token__jti=token["jti"]).exists()

    api_client.force_authenticate(None)
    login = api_client.post("/api/auth/login/", {"email": other.email, "password": DEFAULT_PASSWORD}, format="json")
    assert login.status_code == 401

    api_client.force_authenticate(admin)
    assert api_client.patch(detail, {"is_active": True}, format="json").json()["status"] == "ACTIVE"


def test_admins_cannot_revoke_themselves(api_client, admin):
    response = api_client.patch(f"{STAFF}{admin.id}/", {"is_active": False}, format="json")
    assert response.status_code == 400
    assert "your own access" in str(response.json())


def test_reset_password(api_client, admin):
    other = AdminFactory()
    password = api_client.post(f"{STAFF}{other.id}/reset-password/").json()["temporary_password"]
    other.refresh_from_db()
    assert other.check_password(password)
    assert other.must_change_password is True


def test_members_cannot_manage_staff(api_client):
    member = TraderFactory().user
    api_client.force_authenticate(member)
    assert api_client.get(STAFF).status_code == 403
    assert api_client.post(STAFF, {"first_name": "X", "email": "x@example.com"}, format="json").status_code == 403
    assert api_client.patch(f"{STAFF}{member.id}/", {"is_active": False}, format="json").status_code == 403


def test_the_staff_list_uses_a_fixed_number_of_queries(api_client, admin, django_assert_max_num_queries):
    for _ in range(10):
        AdminFactory()
    with django_assert_max_num_queries(4):
        assert len(api_client.get(STAFF).json()) == 11
