"""
Admin › Reports: Excel workbooks for members, sales, auctions and claims.

Each workbook has a Summary sheet with the totals and a sheet with one row per record. Sales,
auctions and claims cover one season (July–June); members are everyone, as they are today.
"""

import datetime
import io
from collections import defaultdict
from collections.abc import Callable, Iterable

from django.db.models import Count
from django.utils import timezone
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

from apps.auctions.models import Auction
from apps.claims.models import Claim
from apps.traders.models import Trader

from .season import season_range, season_statistics

HEADING_FONT = Font(bold=True, color="FFFFFF")
HEADING_FILL = PatternFill("solid", fgColor="1B3D2B")
DATE_FORMAT = "DD/MM/YYYY"
TONNES_FORMAT = "#,##0.000"
MONEY_FORMAT = "#,##0"

Column = tuple[str, Callable, str | None]


def _sheet(book: Workbook, title: str, columns: list[Column], records: Iterable, *, first: bool = False):
    sheet = book.active if first else book.create_sheet()
    sheet.title = title
    sheet.append([heading for heading, _, _ in columns])
    for cell in sheet[1]:
        cell.font = HEADING_FONT
        cell.fill = HEADING_FILL
    for record in records:
        sheet.append([value(record) for _, value, _ in columns])
        for cell, (_, _, number_format) in zip(sheet[sheet.max_row], columns, strict=True):
            # Text that starts like a formula stays text, so a name like "=SUM(…)" can't run in Excel.
            if isinstance(cell.value, str) and cell.value.startswith("="):
                cell.data_type = "s"
            if number_format and cell.value is not None:
                cell.number_format = number_format
    for i, (heading, _, _) in enumerate(columns, start=1):
        width = max([len(heading), *(len(str(c.value or "")) for c in sheet[get_column_letter(i)][1:200])])
        sheet.column_dimensions[get_column_letter(i)].width = min(max(width + 2, 10), 50)
    sheet.freeze_panes = "A2"
    return sheet


def _summary(book: Workbook, title: str, rows: list[tuple[str, object]]):
    sheet = book.active
    sheet.title = "Summary"
    sheet.append([title])
    sheet["A1"].font = Font(bold=True, size=14, color="1B3D2B")
    sheet.append([f"Downloaded {timezone.localdate():%d %B %Y}"])
    sheet.append([])
    for label, value in rows:
        sheet.append([label, value])
        cell = sheet.cell(row=sheet.max_row, column=2)
        if isinstance(value, float):
            cell.number_format = TONNES_FORMAT
        elif isinstance(value, int):
            cell.number_format = MONEY_FORMAT
        elif isinstance(value, datetime.date):
            cell.number_format = DATE_FORMAT
    sheet.column_dimensions["A"].width = 34
    sheet.column_dimensions["B"].width = 24


def _save(book: Workbook) -> bytes:
    out = io.BytesIO()
    book.save(out)
    return out.getvalue()


def members_report() -> bytes:
    traders = list(Trader.objects.select_related("user").order_by("member_id"))
    counts = {row["status"]: row["n"] for row in Trader.objects.values("status").annotate(n=Count("id"))}
    book = Workbook()
    _summary(
        book,
        "TCTA members",
        [("Members", len(traders)), *((label, counts.get(code, 0)) for code, label in Trader.STATUS_CHOICES)],
    )
    _sheet(
        book,
        "Members",
        [
            ("Member ID", lambda t: t.member_id, None),
            ("Business name", lambda t: t.business_name, None),
            ("Contact person", lambda t: t.contact_person, None),
            ("Phone", lambda t: t.business_phone, None),
            ("Email", lambda t: t.user.email, None),
            ("Location", lambda t: t.location, None),
            ("Region", lambda t: t.region, None),
            ("Country", lambda t: t.country, None),
            ("Status", lambda t: t.get_status_display(), None),
            ("Join date", lambda t: t.join_date, DATE_FORMAT),
            ("Valid until", lambda t: t.membership_end, DATE_FORMAT),
            ("Last sign-in", lambda t: t.user.last_login.date() if t.user.last_login else None, DATE_FORMAT),
        ],
        traders,
    )
    return _save(book)


def _season_auctions(season: str):
    start, end = season_range(season)
    return Auction.objects.select_related("union").filter(date__range=(start, end)).order_by("date", "union__name")


def _weighted_average(auctions: list[Auction]) -> int:
    return round(sum(a.sold_tonnes * a.average_price for a in auctions) / sum(a.sold_tonnes for a in auctions))


def sales_report(season: str) -> bytes:
    stats = season_statistics(season)
    totals = stats["totals"] or {}
    sold = list(_season_auctions(season).filter(status=Auction.Status.SOLD))
    book = Workbook()
    _summary(
        book,
        f"Cashew sales, season {season}",
        [
            ("Auctions sold", totals.get("auctions_sold", 0)),
            ("Tonnes sold", totals.get("total_tonnes", 0.0)),
            ("Total value (TZS)", totals.get("total_value", 0)),
            ("Average price (TZS/kg)", totals.get("average_price", 0)),
            ("Highest price (TZS/kg)", stats["highest_price"] or 0),
            ("Lowest price (TZS/kg)", stats["lowest_price"] or 0),
            ("Tonnes offered but not sold", totals.get("remaining_tonnes", 0.0)),
        ],
    )
    by_union: dict[str, list[Auction]] = defaultdict(list)
    for auction in sold:
        by_union[auction.union.name].append(auction)
    unions = sorted(by_union.items(), key=lambda row: -sum(a.sold_tonnes for a in row[1]))
    _sheet(
        book,
        "By union",
        [
            ("Union", lambda row: row[0], None),
            ("Auctions", lambda row: len(row[1]), None),
            ("Tonnes sold", lambda row: sum(a.sold_tonnes for a in row[1]), TONNES_FORMAT),
            ("Value (TZS)", lambda row: sum(a.total_value for a in row[1]), MONEY_FORMAT),
            ("Average price (TZS/kg)", lambda row: _weighted_average(row[1]), MONEY_FORMAT),
            ("Highest (TZS/kg)", lambda row: max(a.highest_price for a in row[1]), MONEY_FORMAT),
            ("Lowest (TZS/kg)", lambda row: min(a.lowest_price for a in row[1]), MONEY_FORMAT),
        ],
        unions,
    )
    _sheet(
        book,
        "Sales",
        [
            ("Date", lambda a: a.date, DATE_FORMAT),
            ("Union", lambda a: a.union.name, None),
            ("Auction ID", lambda a: a.display_id, None),
            ("Venue", lambda a: a.venue, None),
            ("Tonnes offered", lambda a: a.offered_tonnes, TONNES_FORMAT),
            ("Tonnes sold", lambda a: a.sold_tonnes, TONNES_FORMAT),
            ("Highest (TZS/kg)", lambda a: a.highest_price, MONEY_FORMAT),
            ("Lowest (TZS/kg)", lambda a: a.lowest_price, MONEY_FORMAT),
            ("Average (TZS/kg)", lambda a: a.average_price, MONEY_FORMAT),
            ("Value (TZS)", lambda a: a.total_value, MONEY_FORMAT),
        ],
        sold,
    )
    return _save(book)


def auctions_report(season: str) -> bytes:
    auctions = list(_season_auctions(season))
    counts = defaultdict(int)
    for auction in auctions:
        counts[auction.status] += 1
    book = Workbook()
    _summary(
        book,
        f"Cashew auctions, season {season}",
        [("Auctions", len(auctions)), *((label, counts[code]) for code, label in Auction.Status.choices)],
    )
    _sheet(
        book,
        "Auctions",
        [
            ("Date", lambda a: a.date, DATE_FORMAT),
            ("Union", lambda a: a.union.name, None),
            ("Auction ID", lambda a: a.display_id, None),
            ("Venue", lambda a: a.venue, None),
            ("Status", lambda a: a.get_status_display(), None),
            ("Tonnes offered", lambda a: a.offered_tonnes, TONNES_FORMAT),
            ("Tonnes sold", lambda a: a.sold_tonnes, TONNES_FORMAT),
            ("Highest (TZS/kg)", lambda a: a.highest_price, MONEY_FORMAT),
            ("Lowest (TZS/kg)", lambda a: a.lowest_price, MONEY_FORMAT),
            ("Average (TZS/kg)", lambda a: a.average_price, MONEY_FORMAT),
            ("Notes", lambda a: a.notes, None),
        ],
        auctions,
    )
    return _save(book)


def claims_report(season: str) -> bytes:
    start, end = season_range(season)
    claims = list(
        Claim.objects.select_related("trader").filter(submitted_at__range=(start, end)).order_by("submitted_at", "id")
    )
    statuses = defaultdict(int)
    types = defaultdict(int)
    for claim in claims:
        statuses[claim.status] += 1
        types[claim.type] += 1
    book = Workbook()
    _summary(
        book,
        f"Claims lodged, season {season}",
        [
            ("Claims", len(claims)),
            *((label, statuses[code]) for code, label in Claim.Status.choices),
            ("", None),
            ("By type", None),
            *((label, types[code]) for code, label in Claim.Type.choices),
        ],
    )
    _sheet(
        book,
        "Claims",
        [
            ("Claim ID", lambda c: c.claim_id, None),
            ("Lodged", lambda c: c.submitted_at, DATE_FORMAT),
            ("Member ID", lambda c: c.trader.member_id, None),
            ("Member", lambda c: c.trader.business_name, None),
            ("Type", lambda c: c.get_type_display(), None),
            ("Status", lambda c: c.get_status_display(), None),
            ("Last updated", lambda c: timezone.localdate(c.updated_at), DATE_FORMAT),
            ("Description", lambda c: c.description, None),
        ],
        claims,
    )
    return _save(book)


REPORTS = {
    "members": ("TCTA members", lambda season: members_report()),
    "sales": ("TCTA sales", sales_report),
    "auctions": ("TCTA auctions", auctions_report),
    "claims": ("TCTA claims", claims_report),
}
