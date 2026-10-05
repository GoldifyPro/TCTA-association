import pytest
from rest_framework.throttling import ScopedRateThrottle

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import ContactMessage

pytestmark = pytest.mark.django_db

CONTACT = "/api/contact/"
MANAGE = "/api/contact/manage/"
MESSAGE = {
    "name": " Amina Said ",
    "email": "amina@example.com",
    "phone": "+255 700 000 000",
    "subject": "MEMBERSHIP",
    "message": "How do I join?",
}


def test_visitors_send_a_message(api_client):
    response = api_client.post(CONTACT, MESSAGE, format="json", HTTP_AUTHORIZATION="Bearer stale")
    assert response.status_code == 201
    saved = ContactMessage.objects.get()
    assert saved.name == "Amina Said"
    assert saved.handled is False


def test_missing_or_bad_fields_are_explained(api_client):
    response = api_client.post(CONTACT, {**MESSAGE, "email": "not-an-email", "message": " "}, format="json")
    assert response.status_code == 400
    assert set(response.json()) == {"email", "message"}


def test_robots_filling_the_trap_field_are_ignored(api_client):
    assert api_client.post(CONTACT, {**MESSAGE, "website": "http://spam"}, format="json").status_code == 201
    assert not ContactMessage.objects.exists()


def test_the_form_is_rate_limited(api_client, monkeypatch):
    monkeypatch.setattr(ScopedRateThrottle, "THROTTLE_RATES", {"contact": "2/hour"})
    for _ in range(2):
        assert api_client.post(CONTACT, MESSAGE, format="json").status_code == 201
    assert api_client.post(CONTACT, MESSAGE, format="json").status_code == 429


def test_admins_mark_messages_handled_with_a_note(api_client):
    message = ContactMessage.objects.create(name="A", email="a@example.com", subject="GENERAL", message="Hi")
    admin = AdminFactory(first_name="Juma", last_name="Ali")
    api_client.force_authenticate(admin)

    rows = api_client.get(MANAGE).json()
    assert rows[0]["message"] == "Hi"
    assert rows[0]["handled"] is False

    detail = f"{MANAGE}{message.id}/"
    handled = api_client.patch(detail, {"handled": True, "note": "Called back"}, format="json").json()
    assert handled["handled_by_name"] == "Juma Ali"
    assert handled["handled_at"]
    assert handled["note"] == "Called back"

    reopened = api_client.patch(detail, {"handled": False}, format="json").json()
    assert reopened["handled_by_name"] == ""
    assert reopened["handled_at"] is None

    assert api_client.patch(detail, {"message": "changed"}, format="json").json()["message"] == "Hi"
    assert api_client.delete(detail).status_code == 204


def test_members_cannot_read_messages(api_client):
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(MANAGE).status_code == 403
