"""Reading an auction timetable from an Excel (.xlsx) or CSV file.

The admin downloads `template()`, fills in one auction per row and uploads it. `read_rows()` turns
the file into rows with any problems listed per row; nothing is saved until the admin confirms.
"""

import csv
import datetime
import difflib
import io
import re
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from pathlib import PurePath

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from rest_framework.exceptions import ValidationError

from apps.unions.models import Union

from .models import Auction

MAX_FILE_SIZE = 2 * 1024 * 1024
MAX_ROWS = 500

# Column → the headings we accept for it (compared without case, spaces or punctuation).
COLUMNS = {
    "union": ["union", "association", "cooperativeunion", "chamakikuu", "chama"],
    "number": ["auctionno", "auctionnumber", "number", "no", "mnadano", "mnada"],
    "date": ["date", "auctiondate", "tarehe"],
    "venue": ["venue", "place", "location", "warehouse", "mahali"],
    "reference": ["theirauctionid", "auctionid", "reference", "catalogue", "catalogueno", "id"],
    "offered_tonnes": ["tonnesonoffer", "tonnes", "quantity", "quantitytonnes", "tani", "kiasi"],
}
HEADINGS = ["Union", "Auction No.", "Date", "Venue", "Their Auction ID", "Tonnes on offer"]
DATE_FORMATS = ["%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y", "%Y-%m-%d", "%d %b %Y", "%d %B %Y", "%d/%m/%y"]


@dataclass
class Row:
    row: int  # the spreadsheet's row number, for the admin to find it
    union: Union | None = None
    union_text: str = ""
    number: int | None = None
    date: datetime.date | None = None
    venue: str = ""
    reference: str = ""
    offered_tonnes: Decimal | None = None
    problems: list[str] = field(default_factory=list)
    duplicate: bool = False

    @property
    def ready(self) -> bool:
        return not self.problems and not self.duplicate


def _key(text) -> str:
    return re.sub(r"[^a-z]", "", str(text or "").lower())


def template() -> bytes:
    """The Excel template: the headings, one example row, and the union names to use."""
    book = Workbook()
    sheet = book.active
    sheet.title = "Auctions"
    sheet.append(HEADINGS)
    sheet.append(["TANECU", 3, datetime.date(2026, 11, 14), "Mchichira, Tandahimba", "TMX-TANECU-RCN-CAT.003", 3200])
    for cell in sheet[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="1B3D2B")
    sheet["C2"].number_format = "DD/MM/YYYY"
    for column, width in zip("ABCDEF", [18, 12, 14, 28, 28, 16], strict=True):
        sheet.column_dimensions[column].width = width

    unions = book.create_sheet("Unions")
    unions.append(["Union (use these names)", "Full name"])
    unions["A1"].font = unions["B1"].font = Font(bold=True)
    for union in Union.objects.filter(is_active=True):
        unions.append([union.name, union.full_name])
    unions.column_dimensions["A"].width = 24
    unions.column_dimensions["B"].width = 50

    out = io.BytesIO()
    book.save(out)
    return out.getvalue()


def _table(upload) -> list[list]:
    suffix = PurePath(upload.name).suffix.lower()
    if upload.size > MAX_FILE_SIZE:
        raise ValidationError({"file": ["The file is too large (2MB at most)."]})
    if suffix == ".xlsx":
        try:
            sheet = load_workbook(upload, read_only=True, data_only=True).worksheets[0]
        except Exception as exc:  # openpyxl raises many kinds of errors for damaged files
            raise ValidationError({"file": ["This Excel file could not be read."]}) from exc
        return [list(row) for row in sheet.iter_rows(values_only=True)]
    if suffix == ".csv":
        text = upload.read().decode("utf-8-sig", errors="replace")
        return list(csv.reader(io.StringIO(text)))
    raise ValidationError({"file": ["Upload an Excel (.xlsx) or CSV file. Older .xls files: save as .xlsx first."]})


def _columns(header: list) -> dict[str, int]:
    found = {}
    for index, heading in enumerate(header):
        key = _key(heading)
        for column, names in COLUMNS.items():
            if column not in found and key in names:
                found[column] = index
    missing = [label for column, label in (("union", "Union"), ("date", "Date")) if column not in found]
    if missing:
        raise ValidationError(
            {"file": [f"Missing column: {', '.join(missing)}. The first row must have the template's headings."]}
        )
    return found


def _date(value) -> datetime.date | None:
    if isinstance(value, datetime.datetime):
        return value.date()
    if isinstance(value, datetime.date):
        return value
    text = str(value).strip()
    for fmt in DATE_FORMATS:
        try:
            return datetime.datetime.strptime(text, fmt).date()
        except ValueError:
            continue
    return None


def _union(text: str, unions: dict[str, Union]) -> tuple[Union | None, str | None]:
    """The union a cell names (short or full name, with or without LTD), or a problem."""
    key = re.sub(r"(ltd|limited)$", "", _key(text))
    if key in unions:
        return unions[key], None
    close = difflib.get_close_matches(key, list(unions), n=1, cutoff=0.75)
    hint = f" Did you mean {unions[close[0]].name}?" if close else ""
    return None, f'Union "{text}" not found.{hint}'


def read_rows(upload) -> list[Row]:
    table = _table(upload)
    if not table:
        raise ValidationError({"file": ["The file is empty."]})
    columns = _columns(table[0])
    unions = {}
    for union in Union.objects.all():
        unions[_key(union.name)] = union
        if union.full_name:
            unions.setdefault(_key(union.full_name), union)

    def cell(values, column):
        index = columns.get(column)
        value = values[index] if index is not None and index < len(values) else None
        return value if value not in (None, "") else None

    rows: list[Row] = []
    seen: set[tuple[int, datetime.date]] = set()
    for number, values in enumerate(table[1:], start=2):
        if all(v in (None, "") or str(v).strip() == "" for v in values):
            continue
        if len(rows) == MAX_ROWS:
            raise ValidationError({"file": [f"At most {MAX_ROWS} auctions per file."]})
        row = Row(row=number)

        union_text = str(cell(values, "union") or "").strip()
        row.union_text = union_text
        if not union_text:
            row.problems.append("Union is missing.")
        else:
            row.union, problem = _union(union_text, unions)
            if problem:
                row.problems.append(problem)

        raw_date = cell(values, "date")
        row.date = _date(raw_date) if raw_date is not None else None
        if raw_date is None:
            row.problems.append("Date is missing.")
        elif row.date is None:
            row.problems.append(f'Date "{raw_date}" not understood. Use DD/MM/YYYY.')

        raw_number = cell(values, "number")
        if raw_number is not None:
            try:
                row.number = int(Decimal(str(raw_number).strip().lstrip("#")))
                if row.number < 1:
                    raise InvalidOperation
            except (InvalidOperation, ValueError):
                row.problems.append(f'Auction No. "{raw_number}" must be a whole number.')

        raw_tonnes = cell(values, "offered_tonnes")
        if raw_tonnes is not None:
            try:
                row.offered_tonnes = Decimal(str(raw_tonnes).replace(",", "").strip())
                if row.offered_tonnes < 0:
                    raise InvalidOperation
            except InvalidOperation:
                row.problems.append(f'Tonnes "{raw_tonnes}" must be a number.')

        row.venue = str(cell(values, "venue") or "").strip()[:255]
        row.reference = str(cell(values, "reference") or "").strip()[:100]

        if row.union and row.date:
            key = (row.union.pk, row.date)
            if key in seen:
                row.problems.append("The same union and date appear earlier in the file.")
            elif Auction.objects.filter(union=row.union, date=row.date).exists():
                row.duplicate = True
            seen.add(key)
        rows.append(row)

    if not rows:
        raise ValidationError({"file": ["No auctions found under the headings."]})
    return rows


def create_auctions(rows: list[Row], user) -> int:
    ready = [row for row in rows if row.ready]
    Auction.objects.bulk_create(
        Auction(
            union=row.union,
            number=row.number,
            date=row.date,
            venue=row.venue,
            reference=row.reference,
            offered_tonnes=row.offered_tonnes,
            created_by=user,
        )
        for row in ready
    )
    return len(ready)
