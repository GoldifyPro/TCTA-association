"""The Sales Catalogue: members read it, admins keep it."""

import pytest

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import CatalogueProduct

pytestmark = pytest.mark.django_db

URL = "/api/catalogue/"
KERNELS = {
    "name": "Whole Cashew Kernels",
    "category": "Premium",
    "grade": "W180",
    "price_per_kg": 15500,
    "available_tonnes": 850,
    "status": "AVAILABLE",
}


def test_admin_adds_edits_and_deletes_a_product(api_client):
    admin = AdminFactory()
    api_client.force_authenticate(admin)

    created = api_client.post(URL, KERNELS, format="json")
    assert created.status_code == 201
    product = created.json()
    assert product["available_tonnes"] == 850.0
    assert CatalogueProduct.objects.get().updated_by == admin

    changed = api_client.patch(
        f"{URL}{product['id']}/", {"status": "OUT_OF_STOCK", "available_tonnes": 0}, format="json"
    )
    assert changed.json()["status"] == "OUT_OF_STOCK"

    assert api_client.delete(f"{URL}{product['id']}/").status_code == 204
    assert not CatalogueProduct.objects.exists()


def test_members_read_the_catalogue_but_cannot_change_it(api_client):
    product = CatalogueProduct.objects.create(**{**KERNELS, "available_tonnes": 850})
    api_client.force_authenticate(TraderFactory().user)

    rows = api_client.get(URL).json()
    assert [row["name"] for row in rows] == ["Whole Cashew Kernels"]
    assert api_client.post(URL, KERNELS, format="json").status_code == 403
    assert api_client.patch(f"{URL}{product.id}/", {"price_per_kg": 1}, format="json").status_code == 403


def test_visitors_and_blocked_members_see_nothing(api_client):
    assert api_client.get(URL).status_code == 401
    api_client.force_authenticate(TraderFactory(status="SUSPENDED").user)
    assert api_client.get(URL).status_code == 403


@pytest.mark.parametrize(
    ("changes", "field"),
    [({"name": " "}, "name"), ({"price_per_kg": 0}, "price_per_kg"), ({"available_tonnes": -1}, "available_tonnes")],
)
def test_bad_values_are_refused(api_client, changes, field):
    api_client.force_authenticate(AdminFactory())
    response = api_client.post(URL, {**KERNELS, **changes}, format="json")
    assert response.status_code == 400
    assert field in response.json()
