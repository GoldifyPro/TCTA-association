import datetime

import pytest

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import Event

from .test_news import png

pytestmark = pytest.mark.django_db

EVENTS = "/api/events/"
MANAGE = "/api/events/manage/"


def event(**fields):
    defaults = {
        "title": "Member assembly",
        "type": "MEMBER_MEETING",
        "location": "Mtwara",
        "start_date": datetime.date(2026, 10, 20),
        "status": "PUBLISHED",
    }
    return Event.objects.create(**{**defaults, **fields})


def test_visitors_see_published_events_by_date(api_client):
    event(title="Later", start_date=datetime.date(2026, 12, 1))
    event(title="Fair", type="EXHIBITION", start_date=datetime.date(2026, 11, 3), booth="A-12", date_confirmed=False)
    event(title="Hidden", status="DRAFT")

    rows = api_client.get(EVENTS, HTTP_AUTHORIZATION="Bearer stale-token").json()
    assert [r["title"] for r in rows] == ["Fair", "Later"]
    assert rows[0]["type"] == "EXHIBITION"
    assert rows[0]["booth"] == "A-12"
    assert rows[0]["date_confirmed"] is False


def test_admins_add_publish_and_delete_events(api_client):
    api_client.force_authenticate(AdminFactory())
    body = {
        "title": " Nuts Expo ",
        "type": "EXHIBITION",
        "location": "Dubai",
        "start_date": "2026-12-05",
        "end_date": "2026-12-08",
        "description": "TCTA stand",
        "registration_open": "true",
        "image": png(),
    }
    created = api_client.post(MANAGE, body, format="multipart").json()
    assert created["title"] == "Nuts Expo"
    assert created["status"] == "DRAFT"
    assert created["registration_open"] is True
    assert api_client.get(EVENTS).json() == []

    detail = f"{MANAGE}{created['id']}/"
    api_client.patch(detail, {"status": "PUBLISHED"}, format="json")
    api_client.force_authenticate(None)
    image = api_client.get(f"{EVENTS}{created['id']}/image/")
    assert image["Content-Type"] == "image/png"
    image.close()

    api_client.force_authenticate(AdminFactory())
    assert api_client.patch(detail, {"end_date": "2026-12-01"}, format="json").status_code == 400
    assert api_client.patch(detail, {"end_date": None}, format="json").json()["end_date"] is None
    assert api_client.delete(detail).status_code == 204
    assert not Event.objects.exists()


def test_members_cannot_manage_events(api_client):
    item = event()
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(MANAGE).status_code == 403
    assert api_client.patch(f"{MANAGE}{item.id}/", {"title": "X"}, format="json").status_code == 403
