import datetime

import pytest
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.auctions.models import Auction
from apps.claims.models import Claim
from apps.unions.models import Union

pytestmark = pytest.mark.django_db

URL = "/api/statistics/overview/"


def test_overview_counts_what_needs_attention(api_client):
    active = TraderFactory(status="ACTIVE")
    TraderFactory(status="SUSPENDED")
    tanecu = Union.objects.get(name="TANECU")
    today = timezone.localdate()
    Auction.objects.create(union=tanecu, date=today)
    Auction.objects.create(union=tanecu, date=today + datetime.timedelta(days=1))
    Claim.objects.create(trader=active, type=Claim.Type.choices[0][0], description="Late payment")
    Claim.objects.create(trader=active, type=Claim.Type.choices[0][0], description="Done", status=Claim.Status.RESOLVED)

    api_client.force_authenticate(AdminFactory())
    data = api_client.get(URL).json()

    assert data["total_members"] == 1
    assert data["active_auctions"] == 1
    assert data["pending_claims"] == 1
    assert data["new_applications"] == 0
    assert data["checked_at"]


def test_only_admins_see_the_overview(api_client):
    assert api_client.get(URL).status_code == 401
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(URL).status_code == 403


def test_the_public_website_gets_its_figures_without_signing_in(api_client):
    member = TraderFactory(status="ACTIVE", country="Tanzania")
    TraderFactory(status="ACTIVE", country=" tanzania ")
    TraderFactory(status="ACTIVE", country="Kenya")
    TraderFactory(status="BLOCKED", country="Uganda")
    kind = Claim.Type.choices[0][0]
    Claim.objects.create(trader=member, type=kind, description="Done", status=Claim.Status.RESOLVED)
    Claim.objects.create(trader=member, type=kind, description="Open")

    response = api_client.get("/api/statistics/public/", HTTP_AUTHORIZATION="Bearer expired-token")
    assert response.status_code == 200
    assert response.json() == {"active_members": 3, "countries_reached": 2, "issues_resolved": 1}
