from unittest import mock

import pytest
from django.conf import settings as django_settings
from django.core import mail
from django.test import override_settings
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


def test_deleting_moves_a_message_to_deleted_and_back(api_client):
    message = ContactMessage.objects.create(name="A", email="a@example.com", subject="GENERAL", message="Hi")
    api_client.force_authenticate(AdminFactory(first_name="Juma", last_name="Ali"))
    detail = f"{MANAGE}{message.id}/"

    assert api_client.delete(detail).status_code == 405
    deleted = api_client.patch(detail, {"deleted": True}, format="json").json()
    assert deleted["deleted_at"]
    assert deleted["deleted_by_name"] == "Juma Ali"
    assert api_client.get(MANAGE).json()[0]["deleted_at"]

    restored = api_client.patch(detail, {"deleted": False}, format="json").json()
    assert restored["deleted_at"] is None
    assert restored["deleted_by_name"] == ""
    assert ContactMessage.objects.filter(pk=message.pk).exists()


def test_admins_reply_from_tctas_address(api_client):
    message = ContactMessage.objects.create(
        name="Amina", email="amina@example.com", subject="MEMBERSHIP", message="How do I join?\nThanks"
    )
    api_client.force_authenticate(AdminFactory(first_name="Juma", last_name="Ali"))

    with override_settings(DEFAULT_FROM_EMAIL="TCTA <info@tcta.co.tz>"):
        response = api_client.post(f"{MANAGE}{message.id}/reply/", {"body": " Apply online. "}, format="json")
    assert response.status_code == 201
    data = response.json()
    assert data["replies"][0]["body"] == "Apply online."
    assert data["replies"][0]["sent_by_name"] == "Juma Ali"
    assert data["handled"] is True
    assert data["handled_by_name"] == "Juma Ali"

    sent = mail.outbox[-1]
    assert sent.to == ["amina@example.com"]
    assert sent.from_email == "TCTA <info@tcta.co.tz>"
    assert sent.subject == "Re: Membership Enquiry (TCTA)"
    assert "Apply online." in sent.body
    assert "> How do I join?\n> Thanks" in sent.body


def test_a_reply_the_mail_server_refuses_is_not_saved(api_client):
    message = ContactMessage.objects.create(name="A", email="a@example.com", subject="GENERAL", message="Hi")
    api_client.force_authenticate(AdminFactory())
    with mock.patch("django.core.mail.EmailMessage.send", side_effect=OSError("refused")):
        response = api_client.post(f"{MANAGE}{message.id}/reply/", {"body": "Hello"}, format="json")
    assert response.status_code == 502
    assert "could not be sent" in response.json()["detail"]
    message.refresh_from_db()
    assert not message.replies.exists()
    assert message.handled is False


def test_replies_need_text_and_a_message_that_is_not_deleted(api_client):
    message = ContactMessage.objects.create(name="A", email="a@example.com", subject="GENERAL", message="Hi")
    api_client.force_authenticate(AdminFactory())
    reply = f"{MANAGE}{message.id}/reply/"
    assert api_client.post(reply, {"body": "  "}, format="json").json() == {"body": ["Write your reply."]}

    api_client.patch(f"{MANAGE}{message.id}/", {"deleted": True}, format="json")
    response = api_client.post(reply, {"body": "Hello"}, format="json")
    assert response.status_code == 400
    assert not mail.outbox


def test_a_name_with_line_breaks_still_reaches_tcta(api_client, django_capture_on_commit_callbacks, settings):
    settings.TCTA_NOTIFY_EMAILS = ["info@tcta.co.tz"]
    with django_capture_on_commit_callbacks(execute=True):
        api_client.post(CONTACT, {**MESSAGE, "name": "Amina\r\nBcc: x@example.com"}, format="json")
    assert ContactMessage.objects.get().name == "Amina Bcc: x@example.com"
    assert "\n" not in mail.outbox[-1].subject


def test_members_cannot_read_messages(api_client):
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(MANAGE).status_code == 403
    message = ContactMessage.objects.create(name="A", email="a@example.com", subject="GENERAL", message="Hi")
    assert api_client.post(f"{MANAGE}{message.id}/reply/", {"body": "Hi"}, format="json").status_code == 403


def test_a_made_up_forwarded_address_does_not_escape_the_limit(api_client, monkeypatch):
    """Behind nginx (NUM_PROXIES=1) only the address nginx added counts, not what the visitor sent."""
    monkeypatch.setattr(ScopedRateThrottle, "THROTTLE_RATES", {"contact": "2/hour"})
    with override_settings(REST_FRAMEWORK={**django_settings.REST_FRAMEWORK, "NUM_PROXIES": 1}):
        for fake in ["1.1.1.1", "2.2.2.2", "3.3.3.3"]:
            status = api_client.post(
                CONTACT, MESSAGE, format="json", HTTP_X_FORWARDED_FOR=f"{fake}, 196.41.0.7"
            ).status_code
        assert status == 429
