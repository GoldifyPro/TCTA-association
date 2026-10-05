import datetime
from decimal import Decimal

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.auctions.models import Auction, season_of
from apps.unions.models import Union

pytestmark = pytest.mark.django_db

URL = "/api/auctions/"
TODAY = timezone.localdate()
DAY = datetime.timedelta(days=1)


@pytest.fixture
def member():
    return TraderFactory().user


@pytest.fixture
def admin():
    return AdminFactory()


@pytest.fixture
def tanecu():
    return Union.objects.get(name="TANECU")


def auction(union, date, **fields):
    return Auction.objects.create(union=union, date=date, **fields)


def sold(union, date, **fields):
    results = {
        "status": Auction.Status.SOLD,
        "offered_tonnes": Decimal("500"),
        "sold_tonnes": Decimal("320.5"),
        "highest_price": 2950,
        "lowest_price": 2600,
        "average_price": 2800,
    }
    return auction(union, date, **{**results, **fields})


def test_season_runs_from_july():
    assert season_of(datetime.date(2025, 11, 10)) == "2025/26"
    assert season_of(datetime.date(2026, 1, 5)) == "2025/26"
    assert season_of(datetime.date(2026, 7, 1)) == "2026/27"


def test_each_list_shows_the_auctions_at_that_stage(api_client, member, tanecu):
    upcoming = auction(tanecu, TODAY + 3 * DAY, number=4, venue="Mchichira")
    today = auction(tanecu, TODAY, reference="TMX-TANECU-RCN-CAT.003")
    awaiting = auction(tanecu, TODAY - 2 * DAY, number=2)
    done = sold(tanecu, TODAY - 7 * DAY, number=1)
    cancelled = auction(tanecu, TODAY - DAY, status=Auction.Status.CANCELLED)
    api_client.force_authenticate(member)

    def ids(scope):
        return [a["id"] for a in api_client.get(f"{URL}{scope}/").json()]

    assert ids("upcoming") == [upcoming.id]
    assert ids("ongoing") == [awaiting.id, today.id]
    assert ids("completed") == [cancelled.id, done.id]

    row = api_client.get(f"{URL}upcoming/").json()[0]
    assert row["display_id"] == "TANECU #4"
    assert row["union_name"] == "TANECU"
    assert row["venue"] == "Mchichira"
    assert api_client.get(f"{URL}ongoing/").json()[1]["display_id"] == "TMX-TANECU-RCN-CAT.003"


def test_completed_auctions_carry_highest_lowest_and_average(api_client, member, tanecu):
    sold(tanecu, TODAY - DAY)
    api_client.force_authenticate(member)
    row = api_client.get(f"{URL}completed/").json()[0]

    assert (row["highest_price"], row["lowest_price"], row["average_price"]) == (2950, 2600, 2800)
    assert row["sold_tonnes"] == 320.5
    assert row["total_value"] == 897_400_000
    assert row["remaining_tonnes"] == 179.5


def test_quantity_sold_is_calculated_from_sold_auctions(api_client, member, tanecu):
    sold(tanecu, TODAY - DAY)
    auction(tanecu, TODAY - 2 * DAY, status=Auction.Status.UNSOLD, highest_price=2000)
    api_client.force_authenticate(member)

    rows = api_client.get("/api/statistics/union-sales/").json()
    assert rows == [
        {
            "id": rows[0]["id"],
            "union_name": "TANECU",
            "volume_tonnes": 500.0,
            "price_per_kg": 2800,
            "sold_tonnes": 320.5,
            "total_value_tzs": 897_400_000,
            "remaining_tonnes": 179.5,
            "sale_date": str(TODAY - DAY),
        }
    ]


def test_signed_out_visitors_see_nothing(api_client):
    assert api_client.get(f"{URL}upcoming/").status_code == 401
    assert api_client.get("/api/statistics/union-sales/").status_code == 401


def test_admins_schedule_an_auction_then_enter_its_results(api_client, admin, tanecu):
    api_client.force_authenticate(admin)
    body = {"union": tanecu.id, "date": str(TODAY), "number": 3, "venue": "Mchichira", "offered_tonnes": 1200}
    response = api_client.post(URL, body, format="json")
    assert response.status_code == 201
    created = response.json()
    assert created["status"] == "SCHEDULED"
    assert created["season"] == season_of(TODAY)
    assert Auction.objects.get(pk=created["id"]).created_by == admin

    detail = f"{URL}{created['id']}/"
    half = {"status": "SOLD", "sold_tonnes": 1100}
    assert api_client.patch(detail, half, format="json").status_code == 400

    prices = {"highest_price": 3000, "lowest_price": 2500, "average_price": 2700}
    assert api_client.patch(detail, {**half, **prices, "average_price": 3100}, format="json").status_code == 400
    assert api_client.patch(detail, {**half, **prices, "sold_tonnes": 1300}, format="json").status_code == 400

    response = api_client.patch(detail, {**half, **prices}, format="json")
    assert response.status_code == 200
    assert response.json()["remaining_tonnes"] == 100


def test_results_cannot_be_entered_before_the_auction(api_client, admin, tanecu):
    api_client.force_authenticate(admin)
    future = auction(tanecu, TODAY + DAY)
    response = api_client.patch(f"{URL}{future.id}/", {"status": "UNSOLD"}, format="json")
    assert response.status_code == 400
    assert "on or after the auction date" in str(response.json())


def test_going_back_to_scheduled_clears_the_results(api_client, admin, tanecu):
    api_client.force_authenticate(admin)
    done = sold(tanecu, TODAY - DAY)
    response = api_client.patch(f"{URL}{done.id}/", {"status": "SCHEDULED"}, format="json")
    assert response.json()["average_price"] is None
    assert response.json()["sold_tonnes"] is None


def test_auctions_with_results_cannot_be_deleted(api_client, admin, tanecu):
    api_client.force_authenticate(admin)
    assert api_client.delete(f"{URL}{sold(tanecu, TODAY - DAY).id}/").status_code == 400
    assert api_client.delete(f"{URL}{auction(tanecu, TODAY + DAY).id}/").status_code == 204


def test_members_cannot_change_auctions(api_client, member, tanecu):
    api_client.force_authenticate(member)
    scheduled = auction(tanecu, TODAY + DAY)
    assert api_client.post(URL, {"union": tanecu.id, "date": str(TODAY)}, format="json").status_code == 403
    assert api_client.patch(f"{URL}{scheduled.id}/", {"venue": "X"}, format="json").status_code == 403


def test_members_download_the_catalogue(api_client, admin, member, tanecu):
    api_client.force_authenticate(admin)
    pdf = SimpleUploadedFile("TMX-TANECU-RCN-CAT.001.pdf", b"%PDF-1.4 catalogue")
    body = {"union": tanecu.id, "date": str(TODAY + DAY), "catalogue": pdf}
    created = api_client.post(URL, body, format="multipart").json()
    assert created["has_catalogue"] is True
    assert "catalogue" not in created

    api_client.force_authenticate(member)
    response = api_client.get(f"{URL}{created['id']}/catalogue/")
    assert response.status_code == 200
    assert response["Content-Type"] == "application/pdf"
    assert api_client.get(f"{URL}{auction(tanecu, TODAY).id}/catalogue/").status_code == 404
