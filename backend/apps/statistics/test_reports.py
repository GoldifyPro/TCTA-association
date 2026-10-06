import datetime
import io

import pytest
from django.utils import timezone
from openpyxl import load_workbook

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.auctions.models import Auction, season_of
from apps.claims.models import Claim
from apps.unions.models import Union

pytestmark = pytest.mark.django_db


def _download(api_client, kind, **params):
    api_client.force_authenticate(AdminFactory())
    response = api_client.get(f"/api/statistics/reports/{kind}/", params)
    assert response.status_code == 200, response.content
    assert response["Content-Type"].startswith("application/vnd.openxmlformats")
    return response, load_workbook(io.BytesIO(response.content))


def _rows(sheet):
    return [list(row) for row in sheet.iter_rows(values_only=True)]


def test_sales_report_has_a_summary_by_union_and_each_sale(api_client):
    tanecu, mamcu = Union.objects.get(name="TANECU"), Union.objects.get(name="MAMCU")
    for union, day, tonnes, price in [(tanecu, 10, 100, 3000), (mamcu, 12, 300, 2800), (tanecu, 20, 50, 3200)]:
        Auction.objects.create(
            union=union,
            date=datetime.date(2025, 11, day),
            status=Auction.Status.SOLD,
            sold_tonnes=tonnes,
            highest_price=price,
            lowest_price=price,
            average_price=price,
        )
    Auction.objects.create(
        union=tanecu,
        date=datetime.date(2024, 11, 1),
        status=Auction.Status.SOLD,
        sold_tonnes=9,
        highest_price=1,
        lowest_price=1,
        average_price=1,
    )  # another season

    response, book = _download(api_client, "sales", season="2025/26")

    assert response["Content-Disposition"] == 'attachment; filename="TCTA sales 2025-26.xlsx"'
    assert book.sheetnames == ["Summary", "By union", "Sales"]
    summary = dict(row[:2] for row in _rows(book["Summary"])[3:])
    assert summary["Auctions sold"] == 3
    assert summary["Tonnes sold"] == 450
    by_union = _rows(book["By union"])
    assert by_union[1][:3] == ["MAMCU", 1, 300]
    assert by_union[2][:3] == ["TANECU", 2, 150]
    sales = _rows(book["Sales"])
    assert len(sales) == 4
    assert sales[1][0] == datetime.datetime(2025, 11, 10)


def test_members_report_lists_everyone_and_keeps_formula_like_text_as_text(api_client):
    TraderFactory(status="ACTIVE", business_name="=HYPERLINK(1)")
    TraderFactory(status="SUSPENDED")
    _, book = _download(api_client, "members")
    members = book["Members"]
    assert members.max_row == 3
    names = [members.cell(row=r, column=2) for r in (2, 3)]
    cell = next(c for c in names if str(c.value).startswith("="))
    assert cell.data_type == "s"
    summary = dict(row[:2] for row in _rows(book["Summary"])[3:])
    assert summary["Members"] == 2


def test_auctions_and_claims_reports_cover_the_season(api_client):
    tanecu = Union.objects.get(name="TANECU")
    Auction.objects.create(union=tanecu, date=datetime.date(2025, 10, 1), status=Auction.Status.CANCELLED)
    Auction.objects.create(union=tanecu, date=datetime.date(2026, 2, 1))
    _, book = _download(api_client, "auctions", season="2025/26")
    assert book["Auctions"].max_row == 3

    member = TraderFactory(status="ACTIVE")
    Claim.objects.create(trader=member, type=Claim.Type.FRAUD, description="Short weight")
    _, book = _download(api_client, "claims", season=season_of(timezone.localdate()))
    rows = _rows(book["Claims"])
    assert rows[1][4] == "Fraud"


def test_reports_are_for_admins_only(api_client):
    assert api_client.get("/api/statistics/reports/sales/").status_code == 401
    api_client.force_authenticate(TraderFactory(status="ACTIVE").user)
    assert api_client.get("/api/statistics/reports/sales/").status_code == 403
    api_client.force_authenticate(AdminFactory())
    assert api_client.get("/api/statistics/reports/nothing/").status_code == 404
    assert api_client.get("/api/statistics/reports/sales/", {"season": "abc"}).status_code == 400
