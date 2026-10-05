import datetime
from decimal import Decimal

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.auctions.models import Auction, season_of
from apps.content.models import MarketBulletin
from apps.unions.models import Union

pytestmark = pytest.mark.django_db

BULLETINS = "/api/bulletins/"
MANAGE = "/api/bulletins/manage/"


def test_admins_publish_a_bulletin_with_its_pdf(api_client):
    api_client.force_authenticate(AdminFactory())
    body = {
        "issue_number": "12",
        "title": "Market Bulletin",
        "period": "September 2026",
        "summary": "Prices firm",
        "pdf": SimpleUploadedFile("bulletin-12.pdf", b"%PDF-1.4"),
    }
    created = api_client.post(MANAGE, body, format="multipart").json()
    assert created["status"] == "DRAFT"
    assert created["pdf_name"] == "bulletin-12.pdf"
    assert api_client.get(BULLETINS).json() == []

    api_client.patch(f"{MANAGE}{created['id']}/", {"status": "PUBLISHED"}, format="json")
    api_client.force_authenticate(None)
    rows = api_client.get(BULLETINS, HTTP_AUTHORIZATION="Bearer stale").json()
    assert [r["period"] for r in rows] == ["September 2026"]
    pdf = api_client.get(rows[0]["pdf_url"])
    assert pdf["Content-Type"] == "application/pdf"
    assert pdf["Content-Disposition"].startswith("inline")
    pdf.close()


def test_the_bulletin_file_must_be_a_pdf(api_client):
    api_client.force_authenticate(AdminFactory())
    body = {"title": "X", "period": "Oct", "summary": "Y", "pdf": SimpleUploadedFile("photo.png", b"png")}
    assert "must be a PDF" in str(api_client.post(MANAGE, body, format="multipart").json())


def test_members_cannot_manage_bulletins(api_client):
    bulletin = MarketBulletin.objects.create(title="X", period="Oct", summary="Y")
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(MANAGE).status_code == 403
    assert api_client.get(f"{MANAGE}draft/").status_code == 403
    assert api_client.delete(f"{MANAGE}{bulletin.id}/").status_code == 403


def test_the_draft_is_worked_out_from_the_auction_results(api_client):
    today = timezone.localdate()
    tanecu, mamcu = Union.objects.get(name="TANECU"), Union.objects.get(name="MAMCU")
    sold = {"status": Auction.Status.SOLD}
    Auction.objects.create(
        union=tanecu,
        date=today,
        number=3,
        sold_tonnes=Decimal(1000),
        highest_price=3000,
        lowest_price=2500,
        average_price=2800,
        **sold,
    )
    Auction.objects.create(
        union=mamcu,
        date=today,
        number=3,
        sold_tonnes=Decimal(3000),
        highest_price=3200,
        lowest_price=2600,
        average_price=2900,
        **sold,
    )
    Auction.objects.create(union=tanecu, date=today, status=Auction.Status.UNSOLD)
    Auction.objects.create(union=tanecu, date=today + datetime.timedelta(days=5))

    api_client.force_authenticate(AdminFactory())
    draft = api_client.get(f"{MANAGE}draft/").json()

    season = season_of(today)
    assert draft["title"] == f"Cashew auctions: season {season} so far"
    assert "2 auctions sold 4,000 tonnes" in draft["summary"]
    assert "average of 2,875 TZS/kg (highest 3,200, lowest 2,500)" in draft["summary"]
    assert "MAMCU has sold the most" in draft["summary"]
    assert "(1 not sold: prices refused)" in draft["content"]
    assert "Total value: 11,500,000,000 TZS" in draft["content"]
    assert "MAMCU: 3,000 t in 1 auction, average 2,900 TZS/kg" in draft["content"]


def test_a_season_without_results_says_so(api_client):
    api_client.force_authenticate(AdminFactory())
    draft = api_client.get(f"{MANAGE}draft/?season=2019/20").json()
    assert draft["summary"] == "No auction results have been recorded for the 2019/20 season yet."
