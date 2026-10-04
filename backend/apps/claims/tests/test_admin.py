import pytest
from django.urls import reverse

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.claims.models import Claim

pytestmark = pytest.mark.django_db


@pytest.fixture
def staff():
    return AdminFactory(is_staff=True, is_superuser=True)


@pytest.fixture
def admin_client(client, staff):
    client.force_login(staff)
    return client


def test_status_changed_in_django_admin_is_recorded_in_the_history(admin_client, staff):
    claim = Claim.objects.create(trader=TraderFactory(), type="FRAUD", description="Fake receipt.")

    response = admin_client.post(
        reverse("admin:claims_claim_change", args=[claim.pk]),
        {"status": "IN_PROGRESS", "description": "Edited", "events-TOTAL_FORMS": "0", "events-INITIAL_FORMS": "0"},
    )

    assert response.status_code == 302
    claim.refresh_from_db()
    assert (claim.status, claim.description) == ("IN_PROGRESS", "Fake receipt.")
    event = claim.events.get()
    assert (event.author, event.status_from, event.status_to) == (staff, "SUBMITTED", "IN_PROGRESS")


def test_saving_without_changes_adds_nothing(admin_client):
    claim = Claim.objects.create(trader=TraderFactory(), type="FRAUD", description="Fake receipt.")

    admin_client.post(
        reverse("admin:claims_claim_change", args=[claim.pk]),
        {"status": "SUBMITTED", "events-TOTAL_FORMS": "0", "events-INITIAL_FORMS": "0"},
    )

    assert not claim.events.exists()


def test_claims_cannot_be_added_from_the_admin(admin_client):
    assert admin_client.get(reverse("admin:claims_claim_add")).status_code == 403
