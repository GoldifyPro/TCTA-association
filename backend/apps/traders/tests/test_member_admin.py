import pytest
from django.urls import reverse
from django.utils import timezone

from apps.accounts.models import User
from apps.accounts.tests.factories import AdminFactory, UserFactory
from apps.traders.models import Trader

pytestmark = pytest.mark.django_db

ADD_URL = reverse("admin:traders_trader_add")
TEMP_PASSWORD = "Mtwara-Cashew-2026"


@pytest.fixture
def admin_client(client):
    client.force_login(AdminFactory(is_staff=True, is_superuser=True))
    return client


def member_form(**overrides):
    data = {
        "email": "Info@Coastal.TZ",
        "password1": TEMP_PASSWORD,
        "password2": TEMP_PASSWORD,
        "business_name": "Coastal Cashew Traders Ltd",
        "contact_person": "Ahmed Hassan",
        "business_phone": "+255 654 321 098",
        "business_address": "",
        "location": "Mtwara",
        "region": "Mtwara",
        "country": "Tanzania",
        "status": "ACTIVE",
    }
    return {**data, **overrides}


class TestCreateMember:
    def test_creates_login_account_and_profile_together(self, admin_client):
        response = admin_client.post(ADD_URL, member_form())

        assert response.status_code == 302
        trader = Trader.objects.get()
        assert trader.user.email == "info@coastal.tz"
        assert trader.email == "info@coastal.tz"
        assert trader.user.role == User.Role.MEMBER
        assert trader.user.check_password(TEMP_PASSWORD)
        assert not trader.user.is_staff
        assert trader.member_id == f"TCTA-MEM-{timezone.localdate().year}-00001"
        assert trader.approval_date == timezone.localdate()

    def test_member_can_log_in_with_the_registration_email_and_temporary_password(self, admin_client, api_client):
        admin_client.post(ADD_URL, member_form())

        response = api_client.post(
            reverse("accounts:login"), {"email": "info@coastal.tz", "password": TEMP_PASSWORD}, format="json"
        )

        assert response.status_code == 200
        assert response.json()["user"] == {
            "email": "info@coastal.tz",
            "name": "Coastal Cashew Traders Ltd",
            "role": "MEMBER",
            "must_change_password": True,
        }

    def test_rejects_an_email_that_already_has_an_account(self, admin_client):
        UserFactory(email="info@coastal.tz")

        response = admin_client.post(ADD_URL, member_form(email="INFO@coastal.tz"))

        assert response.status_code == 200
        assert "An account with this email already exists." in response.content.decode()
        assert not Trader.objects.exists()

    @pytest.mark.parametrize(
        "passwords,message",
        [
            (("Mtwara-Cashew-2026", "different-one"), "The two passwords don"),
            (("12345678", "12345678"), "too common"),
        ],
    )
    def test_validates_the_temporary_password(self, admin_client, passwords, message):
        response = admin_client.post(ADD_URL, member_form(password1=passwords[0], password2=passwords[1]))

        assert response.status_code == 200
        assert message in response.content.decode()
        assert not User.objects.filter(email="info@coastal.tz").exists()

    def test_member_ids_continue_the_sequence(self, admin_client):
        admin_client.post(ADD_URL, member_form())
        admin_client.post(ADD_URL, member_form(email="second@example.com", business_name="Second Ltd"))

        assert sorted(Trader.objects.values_list("member_id", flat=True))[-1].endswith("-00002")


class TestEditMember:
    def test_changing_the_email_changes_the_login(self, admin_client, api_client):
        admin_client.post(ADD_URL, member_form())
        trader = Trader.objects.get()
        change_url = reverse("admin:traders_trader_change", args=[trader.pk])

        data = {
            key: value for key, value in member_form(email="new@coastal.tz").items() if not key.startswith("password")
        }
        response = admin_client.post(change_url, data)

        assert response.status_code == 302
        trader.user.refresh_from_db()
        assert trader.user.email == "new@coastal.tz"
        login = api_client.post(
            reverse("accounts:login"), {"email": "new@coastal.tz", "password": TEMP_PASSWORD}, format="json"
        )
        assert login.status_code == 200

    def test_cannot_take_another_accounts_email(self, admin_client):
        UserFactory(email="taken@example.com")
        admin_client.post(ADD_URL, member_form())
        trader = Trader.objects.get()

        data = {k: v for k, v in member_form(email="taken@example.com").items() if not k.startswith("password")}
        response = admin_client.post(reverse("admin:traders_trader_change", args=[trader.pk]), data)

        assert response.status_code == 200
        assert "An account with this email already exists." in response.content.decode()

    def test_change_page_links_to_the_login_account(self, admin_client):
        admin_client.post(ADD_URL, member_form())
        trader = Trader.objects.get()

        page = admin_client.get(reverse("admin:traders_trader_change", args=[trader.pk])).content.decode()

        assert reverse("admin:accounts_user_change", args=[trader.user_id]) in page
