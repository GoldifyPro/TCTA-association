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


SEASON_URL = "/api/statistics/season/"


def _sold(union, date, tonnes, avg, low=None, high=None, offered=None):
    return Auction.objects.create(
        union=union,
        date=date,
        status=Auction.Status.SOLD,
        offered_tonnes=offered,
        sold_tonnes=tonnes,
        average_price=avg,
        lowest_price=low or avg,
        highest_price=high or avg,
    )


def test_season_statistics_come_from_sold_auctions(api_client, monkeypatch):
    monkeypatch.setattr(timezone, "localdate", lambda: datetime.date(2026, 1, 20))
    tanecu, mamcu = Union.objects.get(name="TANECU"), Union.objects.get(name="MAMCU")
    _sold(tanecu, datetime.date(2025, 11, 10), 100, 3000, low=2800, high=3200, offered=120)
    _sold(mamcu, datetime.date(2025, 11, 10), 50, 3300, offered=50)
    _sold(mamcu, datetime.date(2025, 12, 5), 200, 2900, low=2500, high=3100)
    unsold = Auction.Status.UNSOLD
    Auction.objects.create(union=tanecu, date=datetime.date(2025, 12, 1), status=unsold, offered_tonnes=30)
    Auction.objects.create(union=tanecu, date=datetime.date(2026, 3, 1))  # scheduled, not counted
    _sold(tanecu, datetime.date(2024, 11, 10), 100, 2000)  # last season, same stretch
    _sold(tanecu, datetime.date(2025, 3, 10), 999, 2000)  # last season, after the same day

    api_client.force_authenticate(TraderFactory(status="ACTIVE").user)
    data = api_client.get(SEASON_URL).json()

    assert data["season"] == "2025/26"
    assert data["seasons"] == ["2025/26", "2024/25"]
    assert data["totals"] == {
        "auctions_sold": 3,
        "total_tonnes": 350.0,
        "total_value": 100_000 * 3000 + 50_000 * 3300 + 200_000 * 2900,
        "average_price": round((100 * 3000 + 50 * 3300 + 200 * 2900) / 350),
        "average_tonnes": round(350 / 3, 3),
        "remaining_tonnes": 50.0,  # 20 left at TANECU's sale + 30 unsold
    }
    assert data["previous"]["total_tonnes"] == 100.0
    assert (data["lowest_price"], data["highest_price"]) == (2500, 3300)
    assert data["top_union"]["union"] == "MAMCU"
    assert data["best_day"] == {"date": "2025-12-05", "tonnes": 200.0}
    assert [m["union"] for m in data["market_share"]] == ["MAMCU", "TANECU"]
    assert data["market_share"][0]["percent"] == 71.4
    assert data["monthly"][0] == {"month": "2025-07", "tonnes": 0.0}
    assert data["monthly"][4:6] == [{"month": "2025-11", "tonnes": 150.0}, {"month": "2025-12", "tonnes": 200.0}]
    assert data["sales_trend"] == {
        "month": "2025-12",
        "previous_month": "2025-11",
        "tonnes": 200.0,
        "previous_tonnes": 150.0,
        "change_percent": 33.3,
    }
    assert "members" not in data


def test_a_season_without_results_is_empty(api_client):
    api_client.force_authenticate(TraderFactory(status="ACTIVE").user)
    data = api_client.get(SEASON_URL, {"season": "2019/20"}).json()
    assert data["totals"] is None
    assert data["previous"] is None
    assert data["market_share"] == []
    assert data["sales_trend"] is None
    assert data["best_day"] is None


def test_admins_also_get_member_figures(api_client):
    recent = TraderFactory(status="ACTIVE")
    recent.user.last_login = timezone.now()
    recent.user.save()
    TraderFactory(status="ACTIVE")
    TraderFactory(status="SUSPENDED")
    api_client.force_authenticate(AdminFactory())
    members = api_client.get(SEASON_URL).json()["members"]
    assert members["total"] == 2
    assert members["activity_rate"] == 50
    assert members["active_days"] == 90


def test_season_statistics_need_a_valid_season_and_a_member(api_client):
    assert api_client.get(SEASON_URL).status_code == 401
    api_client.force_authenticate(TraderFactory(status="ACTIVE").user)
    assert api_client.get(SEASON_URL, {"season": "2025"}).status_code == 400
    assert api_client.get(SEASON_URL, {"season": "2025/27"}).status_code == 400
    assert api_client.get(SEASON_URL, {"season": "0000/01"}).status_code == 400
