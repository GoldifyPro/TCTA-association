import pytest

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.unions.models import Union

pytestmark = pytest.mark.django_db

URL = "/api/unions/"


@pytest.fixture
def member():
    return TraderFactory().user


def test_the_client_unions_are_there_from_the_start(api_client, member):
    api_client.force_authenticate(member)
    unions = api_client.get(URL).json()

    assert len(unions) == 10
    tanecu = next(u for u in unions if u["name"] == "TANECU")
    assert tanecu["location"] == "Tandahimba, Newala"
    assert tanecu["member_count"] is None
    assert "contact_phone" in tanecu
    assert next(u for u in unions if u["name"] == "MAMCU")["website"] == "https://mamcu.or.tz/"


def test_members_see_active_unions_only_and_admins_see_all(api_client, member):
    Union.objects.filter(name="SIFACU").update(is_active=False)

    api_client.force_authenticate(member)
    assert "SIFACU" not in [u["name"] for u in api_client.get(URL).json()]

    api_client.force_authenticate(AdminFactory())
    assert "SIFACU" in [u["name"] for u in api_client.get(URL).json()]


def test_signed_out_visitors_cannot_list_unions(api_client):
    assert api_client.get(URL).status_code == 401


def test_admins_add_and_edit_unions(api_client):
    api_client.force_authenticate(AdminFactory())

    response = api_client.post(URL, {"name": " darecu ", "location": "Dar es Salaam"}, format="json")
    assert response.status_code == 201
    union = response.json()
    assert union["name"] == "DARECU"
    assert union["is_active"] is True

    response = api_client.patch(
        f"{URL}{union['id']}/",
        {"member_count": 42, "contact_phone": "+255 700 000 000", "website": "https://darecu.example.tz/"},
        format="json",
    )
    assert response.status_code == 200
    assert response.json()["member_count"] == 42

    assert api_client.post(URL, {"name": "Tanecu", "location": "X"}, format="json").status_code == 400
    assert api_client.patch(f"{URL}{union['id']}/", {"member_count": -1}, format="json").status_code == 400
    assert api_client.patch(f"{URL}{union['id']}/", {"website": "not a link"}, format="json").status_code == 400


def test_members_cannot_change_unions(api_client, member):
    api_client.force_authenticate(member)
    tanecu = Union.objects.get(name="TANECU")

    assert api_client.post(URL, {"name": "NEW", "location": "X"}, format="json").status_code == 403
    assert api_client.patch(f"{URL}{tanecu.pk}/", {"member_count": 5}, format="json").status_code == 403
