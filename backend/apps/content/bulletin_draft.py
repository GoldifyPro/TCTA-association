"""A draft market bulletin worked out from the auction results admins have entered."""

import datetime

from django.utils import timezone

from apps.auctions.models import Auction, season_of


def _number(value) -> str:
    return f"{value:,.0f}" if value == int(value) else f"{value:,.1f}"


def draft_bulletin(season: str | None = None) -> dict:
    """Title, period, summary and content for a season's auctions so far (the current season by default)."""
    today = timezone.localdate()
    season = season or season_of(today)
    start = datetime.date(int(season[:4]), 7, 1)
    end = datetime.date(start.year + 1, 6, 30)
    auctions = Auction.objects.select_related("union").filter(date__range=(start, min(end, today)))
    sold = [a for a in auctions if a.status == Auction.Status.SOLD]
    unsold = sum(1 for a in auctions if a.status == Auction.Status.UNSOLD)
    upcoming = Auction.objects.filter(status=Auction.Status.SCHEDULED, date__gt=today, date__lte=end).count()

    period = f"Season {season}, to {today:%d %B %Y}"
    title = f"Cashew auctions: season {season} so far"
    if not sold:
        return {
            "title": title,
            "period": period,
            "summary": f"No auction results have been recorded for the {season} season yet.",
            "content": "",
        }

    tonnes = sum(a.sold_tonnes for a in sold)
    average = sum(a.sold_tonnes * a.average_price for a in sold) / tonnes
    value = sum(a.total_value for a in sold)
    highest = max(a.highest_price for a in sold)
    lowest = min(a.lowest_price for a in sold)

    by_union: dict[str, list[Auction]] = {}
    for auction in sold:
        by_union.setdefault(auction.union.name, []).append(auction)
    rows = sorted(
        ((name, sum(a.sold_tonnes for a in items), items) for name, items in by_union.items()),
        key=lambda row: row[1],
        reverse=True,
    )
    top = rows[0][0]
    latest = max(sold, key=lambda a: a.date)

    summary = (
        f"{len(sold)} auctions sold {_number(tonnes)} tonnes of raw cashew nuts this season at an average of "
        f"{_number(average)} TZS/kg (highest {highest:,}, lowest {lowest:,}). {top} has sold the most so far."
    )
    lines = [
        f"Season {season} to {today:%d %B %Y}",
        "",
        f"Auctions with sales: {len(sold)}" + (f" ({unsold} not sold: prices refused)" if unsold else ""),
        f"Tonnes sold: {_number(tonnes)}",
        f"Total value: {value:,} TZS",
        f"Average price: {_number(average)} TZS/kg (highest {highest:,}, lowest {lowest:,})",
        f"Latest auction: {latest.display_id} on {latest.date:%d %B %Y}, average {latest.average_price:,} TZS/kg",
        f"Auctions still scheduled this season: {upcoming}",
        "",
        "By union:",
    ]
    for name, union_tonnes, items in rows:
        union_average = sum(a.sold_tonnes * a.average_price for a in items) / union_tonnes
        lines.append(
            f"{name}: {_number(union_tonnes)} t in {len(items)} auction{'s' if len(items) != 1 else ''}, "
            f"average {_number(union_average)} TZS/kg"
        )
    return {"title": title, "period": period, "summary": summary, "content": "\n".join(lines)}
