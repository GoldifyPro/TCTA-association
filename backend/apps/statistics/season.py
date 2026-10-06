"""
The Statistics section's figures for one cashew season (July–June), worked out from auction results.

Badges compare with the previous season up to the same day (or the whole previous season when the
chosen season is over), so they only appear when there is something real to compare with.
"""

import datetime
from collections import defaultdict
from decimal import Decimal

from django.db.models import Min
from django.utils import timezone

from apps.auctions.models import Auction, season_of
from apps.traders.models import Trader

ACTIVE_DAYS = 90


def season_range(season: str) -> tuple[datetime.date, datetime.date]:
    start = datetime.date(int(season[:4]), 7, 1)
    return start, datetime.date(start.year + 1, 6, 30)


def valid_season(season: str) -> bool:
    if len(season) != 7 or not season[:4].isdigit() or not 2000 <= int(season[:4]) < 2100:
        return False
    return season_of(datetime.date(int(season[:4]), 7, 1)) == season


def seasons_with_auctions(today: datetime.date) -> list[str]:
    """Every season from the first recorded auction to the current one, newest first."""
    first = Auction.objects.aggregate(first=Min("date"))["first"]
    newest = int(season_of(today)[:4])
    oldest = int(season_of(first)[:4]) if first else newest
    return [season_of(datetime.date(year, 7, 1)) for year in range(max(newest, oldest), min(newest, oldest) - 1, -1)]


def _tonnes(value) -> float:
    return float(round(Decimal(value), 3))


def _totals(sold: list[Auction], closed: list[Auction]) -> dict | None:
    if not sold:
        return None
    tonnes = sum(a.sold_tonnes for a in sold)
    remaining = sum(
        (a.offered_tonnes - (a.sold_tonnes or 0) for a in closed if a.offered_tonnes is not None), Decimal(0)
    )
    return {
        "auctions_sold": len(sold),
        "total_tonnes": _tonnes(tonnes),
        "total_value": sum(a.total_value for a in sold),
        "average_price": round(sum(a.sold_tonnes * a.average_price for a in sold) / tonnes) if tonnes else 0,
        "average_tonnes": _tonnes(tonnes / len(sold)),
        "remaining_tonnes": _tonnes(max(remaining, Decimal(0))),
    }


def _results(start: datetime.date, end: datetime.date) -> tuple[list[Auction], list[Auction]]:
    closed = list(
        Auction.objects.select_related("union").filter(
            date__range=(start, end), status__in=(Auction.Status.SOLD, Auction.Status.UNSOLD)
        )
    )
    return [a for a in closed if a.status == Auction.Status.SOLD], closed


def _year_earlier(day: datetime.date) -> datetime.date:
    return day.replace(year=day.year - 1, day=min(day.day, 28) if day.month == 2 else day.day)


def _month_key(day: datetime.date) -> str:
    return f"{day.year}-{day.month:02d}"


def season_statistics(season: str, *, include_members: bool = False) -> dict:
    today = timezone.localdate()
    start, end = season_range(season)
    to = min(end, today)
    sold, closed = _results(start, to)
    totals = _totals(sold, closed)

    # The same stretch of the previous season.
    prev_start = start.replace(year=start.year - 1)
    prev_to = _year_earlier(to)
    previous = _totals(*_results(prev_start, prev_to))

    by_union: dict[str, Decimal] = defaultdict(Decimal)
    by_day: dict[datetime.date, Decimal] = defaultdict(Decimal)
    by_month: dict[str, Decimal] = defaultdict(Decimal)
    for auction in sold:
        by_union[auction.union.name] += auction.sold_tonnes
        by_day[auction.date] += auction.sold_tonnes
        by_month[_month_key(auction.date)] += auction.sold_tonnes

    total = sum(by_union.values(), Decimal(0))
    market_share = [
        {"union": name, "tonnes": _tonnes(tonnes), "percent": float(round(tonnes * 100 / total, 1))}
        for name, tonnes in sorted(by_union.items(), key=lambda row: (-row[1], row[0]))
    ]

    months = []
    for i in range(12):
        month = datetime.date(start.year + (start.month + i - 1) // 12, (start.month + i - 1) % 12 + 1, 1)
        months.append({"month": _month_key(month), "tonnes": _tonnes(by_month.get(_month_key(month), 0))})

    # Sales trend: the latest month with sales against the month before it.
    sales_trend = None
    selling = [i for i, row in enumerate(months) if row["tonnes"] > 0]
    if selling and selling[-1] > 0:
        latest, before = months[selling[-1]], months[selling[-1] - 1]
        change = None
        if before["tonnes"]:
            change = round((latest["tonnes"] - before["tonnes"]) * 100 / before["tonnes"], 1)
        sales_trend = {
            "month": latest["month"],
            "previous_month": before["month"],
            "tonnes": latest["tonnes"],
            "previous_tonnes": before["tonnes"],
            "change_percent": change,
        }

    best_day = None
    if by_day:
        day, tonnes = max(by_day.items(), key=lambda row: (row[1], row[0]))
        best_day = {"date": day, "tonnes": _tonnes(tonnes)}

    data = {
        "season": season,
        "seasons": seasons_with_auctions(today),
        "totals": totals,
        "previous": previous,
        "highest_price": max((a.highest_price for a in sold), default=None),
        "lowest_price": min((a.lowest_price for a in sold), default=None),
        "top_union": market_share[0] if market_share else None,
        "best_day": best_day,
        "sales_trend": sales_trend,
        "market_share": market_share,
        "monthly": months,
    }
    if include_members:
        active = Trader.objects.filter(status="ACTIVE")
        count = active.count()
        recent = active.filter(user__last_login__gte=timezone.now() - datetime.timedelta(days=ACTIVE_DAYS)).count()
        data["members"] = {
            "total": count,
            "joined_this_season": active.filter(approval_date__range=(start, end)).count(),
            "activity_rate": round(recent * 100 / count) if count else None,
            "active_days": ACTIVE_DAYS,
        }
    return data
