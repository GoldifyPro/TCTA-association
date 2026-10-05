import datetime
import io

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from openpyxl import Workbook, load_workbook

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.auctions.models import Auction, AuctionTimetable
from apps.unions.models import Union

pytestmark = pytest.mark.django_db

IMPORT = "/api/auctions/import/"
TIMETABLES = "/api/auctions/timetables/"


@pytest.fixture
def admin_client(api_client):
    api_client.force_authenticate(AdminFactory())
    return api_client


def xlsx(rows, header=("Union", "Auction No.", "Date", "Venue", "Their Auction ID", "Tonnes on offer")):
    book = Workbook()
    sheet = book.active
    sheet.append(list(header))
    for row in rows:
        sheet.append(list(row))
    out = io.BytesIO()
    book.save(out)
    return SimpleUploadedFile("timetable.xlsx", out.getvalue())


def csv_file(text):
    return SimpleUploadedFile("timetable.csv", text.encode())


def test_the_template_lists_the_headings_and_unions(admin_client):
    response = admin_client.get("/api/auctions/template/")
    assert response.status_code == 200
    book = load_workbook(io.BytesIO(response.content))
    assert [c.value for c in book["Auctions"][1]] == [
        "Union",
        "Auction No.",
        "Date",
        "Venue",
        "Their Auction ID",
        "Tonnes on offer",
    ]
    assert "TANECU" in [row[0].value for row in book["Unions"].iter_rows(min_row=2)]


def test_preview_marks_problems_per_row_and_saves_nothing(admin_client):
    tanecu = Union.objects.get(name="TANECU")
    Auction.objects.create(union=tanecu, date=datetime.date(2026, 11, 7))
    upload = xlsx(
        [
            ("TANECU", 4, datetime.datetime(2026, 11, 14), "Mchichira", "TMX-TANECU-RCN-CAT.004", 3200),
            ("Tanecu Ltd", 3, "07/11/2026", "", "", ""),  # already scheduled
            ("TANECO", 5, "21/11/2026", "", "", ""),
            ("MAMCU", "", "next week", "", "", "lots"),
            (None, None, None, None, None, None),  # blank rows are skipped
            ("Masasi and Mtwara Cooperative Union", "", "2026-11-20", "Nanyamba", "", "4,500"),
        ]
    )
    data = admin_client.post(IMPORT, {"file": upload}, format="multipart").json()

    assert data["created"] == 0
    assert Auction.objects.count() == 1
    first, duplicate, typo, bad, full_name = data["rows"]
    assert first["ready"] and first["union_name"] == "TANECU" and first["date"] == "2026-11-14"
    assert first["offered_tonnes"] == 3200
    assert duplicate["duplicate"] and not duplicate["ready"]
    assert typo["problems"] == ['Union "TANECO" not found. Did you mean TANECU?']
    assert bad["problems"] == ['Date "next week" not understood. Use DD/MM/YYYY.', 'Tonnes "lots" must be a number.']
    assert full_name["ready"] and full_name["union_name"] == "MAMCU" and full_name["offered_tonnes"] == 4500
    assert full_name["row"] == 7


def test_confirm_adds_only_the_ready_rows(admin_client):
    upload = csv_file(
        "Union,Auction No.,Date,Venue\nRUNALI,1,10/11/2026,Ruangwa\nRUNALI,2,17/11/2026,Nachingwea\nNOPE,1,1/12/2026,\n"
    )
    data = admin_client.post(IMPORT, {"file": upload, "confirm": "true"}, format="multipart").json()

    assert data["created"] == 2
    assert list(Auction.objects.order_by("date").values_list("number", "venue")) == [(1, "Ruangwa"), (2, "Nachingwea")]

    again = csv_file("Union,Date\nRUNALI,10/11/2026\n")
    assert admin_client.post(IMPORT, {"file": again, "confirm": "true"}, format="multipart").json()["created"] == 0


@pytest.mark.parametrize(
    ("upload", "message"),
    [
        (SimpleUploadedFile("timetable.pdf", b"%PDF"), "Upload an Excel (.xlsx) or CSV file"),
        (SimpleUploadedFile("timetable.xlsx", b"not excel"), "could not be read"),
        (csv_file("Name,When\nTANECU,1/1/2026\n"), "Missing column: Union, Date"),
        (csv_file("Union,Venue\nTANECU,X\n"), "Missing column: Date"),
        (csv_file("Union,Date\n"), "No auctions found"),
    ],
)
def test_unreadable_files_are_explained(admin_client, upload, message):
    response = admin_client.post(IMPORT, {"file": upload}, format="multipart")
    assert response.status_code == 400
    assert message in str(response.json())


def test_members_cannot_import(api_client):
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.post(IMPORT, {"file": csv_file("Union,Date\n")}, format="multipart").status_code == 403
    assert api_client.get("/api/auctions/template/").status_code == 403


def test_timetable_documents_for_members_to_open(admin_client):
    tanecu = Union.objects.get(name="TANECU")
    pdf = SimpleUploadedFile("ratiba.pdf", b"%PDF-1.4 ratiba")
    body = {"title": "TANECU timetable", "union": tanecu.id, "season": "2025/26", "file": pdf}
    created = admin_client.post(TIMETABLES, body, format="multipart").json()
    assert created["union_name"] == "TANECU"
    assert created["file_name"] == "ratiba.pdf"

    bad = {"title": "X", "season": "2025", "file": SimpleUploadedFile("x.pdf", b"%PDF")}
    assert "2025/26" in str(admin_client.post(TIMETABLES, bad, format="multipart").json())

    member = TraderFactory().user
    admin_client.force_authenticate(member)
    assert [t["title"] for t in admin_client.get(TIMETABLES).json()] == ["TANECU timetable"]
    response = admin_client.get(f"{TIMETABLES}{created['id']}/file/")
    assert response["Content-Type"] == "application/pdf"
    response.close()  # release the file (Windows can't delete an open file)
    assert admin_client.delete(f"{TIMETABLES}{created['id']}/").status_code == 403

    admin_client.force_authenticate(AdminFactory())
    assert admin_client.delete(f"{TIMETABLES}{created['id']}/").status_code == 204
    assert not AuctionTimetable.objects.exists()
