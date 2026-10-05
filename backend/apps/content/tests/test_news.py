import datetime
import io

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import NewsPost

pytestmark = pytest.mark.django_db

NEWS = "/api/news/"
MANAGE = "/api/news/manage/"


def png(name="photo.png"):
    out = io.BytesIO()
    Image.new("RGB", (4, 4), "green").save(out, "PNG")
    return SimpleUploadedFile(name, out.getvalue(), content_type="image/png")


def post(**fields):
    defaults = {"title": "Season opens", "category": "TCTA_NEWS", "summary": "Short", "status": "PUBLISHED"}
    return NewsPost.objects.create(**{**defaults, **fields})


def test_visitors_see_published_posts_newest_first(api_client):
    older = post(title="Older", published_on=datetime.date(2026, 8, 1))
    newer = post(title="Newer", published_on=datetime.date(2026, 9, 1), body="Full text")
    post(title="Draft", status="DRAFT")

    rows = api_client.get(NEWS, HTTP_AUTHORIZATION="Bearer stale-token").json()
    assert [r["title"] for r in rows] == ["Newer", "Older"]
    assert rows[0]["body"] == "Full text"
    assert rows[0]["image_url"] is None

    assert api_client.get(f"{NEWS}{newer.id}/").json()["title"] == "Newer"
    assert api_client.get(f"{NEWS}{older.id}/").status_code == 200


def test_drafts_and_their_files_stay_hidden(api_client):
    draft = post(status="DRAFT", image=png())
    assert api_client.get(f"{NEWS}{draft.id}/").status_code == 404
    assert api_client.get(f"{NEWS}{draft.id}/image/").status_code == 404


def test_admins_write_publish_and_attach_files(api_client):
    api_client.force_authenticate(AdminFactory())
    body = {
        "title": " Market outlook ",
        "category": "MARKET_UPDATE",
        "summary": "Prices so far",
        "body": "Long text",
        "published_on": "2026-09-10",
        "image": png(),
        "attachment": SimpleUploadedFile("report.pdf", b"%PDF-1.4"),
    }
    created = api_client.post(MANAGE, body, format="multipart").json()
    assert created["title"] == "Market outlook"
    assert created["status"] == "DRAFT"
    assert created["image_url"] == f"/api/news/{created['id']}/image/"
    assert created["attachment_name"] == "report.pdf"
    assert NewsPost.objects.get().created_by is not None

    preview = api_client.get(f"{MANAGE}{created['id']}/image/")
    assert preview.status_code == 200
    preview.close()

    detail = f"{MANAGE}{created['id']}/"
    assert api_client.patch(detail, {"status": "PUBLISHED"}, format="json").json()["status"] == "PUBLISHED"

    api_client.force_authenticate(None)
    image = api_client.get(f"{NEWS}{created['id']}/image/")
    assert image["Content-Type"] == "image/png"
    assert image["Content-Disposition"] == "inline"
    image.close()
    pdf = api_client.get(f"{NEWS}{created['id']}/attachment/")
    assert pdf["Content-Type"] == "application/pdf"
    pdf.close()

    api_client.force_authenticate(AdminFactory())
    cleared = api_client.patch(detail, {"remove_image": True}, format="json").json()
    assert cleared["image_url"] is None
    assert cleared["attachment_url"]


def test_bad_posts_are_refused(api_client):
    api_client.force_authenticate(AdminFactory())
    missing = api_client.post(MANAGE, {"title": " ", "category": "TCTA_NEWS", "summary": ""}, format="json")
    assert missing.status_code == 400
    assert set(missing.json()) >= {"title", "summary"}

    wrong = {"title": "X", "category": "TCTA_NEWS", "summary": "Y", "image": SimpleUploadedFile("a.pdf", b"%PDF")}
    assert "only JPEG and PNG" in str(api_client.post(MANAGE, wrong, format="multipart").json())


def test_admins_delete_posts_and_members_cannot_manage(api_client):
    item = post()
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(MANAGE).status_code == 403
    assert api_client.delete(f"{MANAGE}{item.id}/").status_code == 403

    api_client.force_authenticate(AdminFactory())
    assert len(api_client.get(MANAGE).json()) == 1
    assert api_client.delete(f"{MANAGE}{item.id}/").status_code == 204
    assert not NewsPost.objects.exists()
