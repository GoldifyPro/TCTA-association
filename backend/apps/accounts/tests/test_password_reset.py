import re

import pytest
from django.core import mail

from apps.accounts.models import User

from .factories import DEFAULT_PASSWORD, AdminFactory, TraderFactory, UserFactory

pytestmark = pytest.mark.django_db

REQUEST_URL = "/api/auth/password-reset/"
CONFIRM_URL = "/api/auth/password-reset/confirm/"


def link_parts(body: str) -> dict:
    uid, token = re.search(r"/reset-password\?uid=([^&\s]+)&token=([^&\s]+)", body).groups()
    return {"uid": uid, "token": token}


def request_reset(api_client, django_capture_on_commit_callbacks, email):
    with django_capture_on_commit_callbacks(execute=True):
        return api_client.post(REQUEST_URL, {"email": email}, format="json")


def test_forgot_password_emails_a_link_that_sets_a_new_password(api_client, django_capture_on_commit_callbacks):
    trader = TraderFactory()
    response = request_reset(api_client, django_capture_on_commit_callbacks, trader.user.email.upper())

    assert response.status_code == 200
    assert len(mail.outbox) == 1
    message = mail.outbox[0]
    assert message.subject == "Reset your TCTA password"
    assert message.to == [trader.user.email]
    assert "http://localhost:5173/reset-password?uid=" in message.body
    assert "&amp;" not in message.body

    body = {**link_parts(message.body), "new_password": "Cashew-Season-2027"}
    response = api_client.post(CONFIRM_URL, body, format="json")
    assert response.status_code == 200
    assert response.json()["role"] == "MEMBER"
    user = User.objects.get(pk=trader.user.pk)
    assert user.check_password("Cashew-Season-2027")
    assert user.must_change_password is False

    # The link works once.
    again = api_client.post(CONFIRM_URL, {**body, "new_password": "Another-Pass-2028"}, format="json")
    assert again.status_code == 400
    assert "invalid or has expired" in again.json()["detail"]


def test_unknown_emails_get_the_same_answer_and_no_email(api_client, django_capture_on_commit_callbacks):
    known = request_reset(api_client, django_capture_on_commit_callbacks, UserFactory().email)
    unknown = request_reset(api_client, django_capture_on_commit_callbacks, "nobody@example.com")
    assert unknown.status_code == 200
    assert unknown.json() == known.json()
    assert len(mail.outbox) == 1


def test_a_weak_or_tampered_password_link_is_refused(api_client, django_capture_on_commit_callbacks):
    user = UserFactory()
    request_reset(api_client, django_capture_on_commit_callbacks, user.email)
    parts = link_parts(mail.outbox[0].body)

    weak = api_client.post(CONFIRM_URL, {**parts, "new_password": "123"}, format="json")
    assert weak.status_code == 400
    assert "new_password" in weak.json()

    tampered = api_client.post(
        CONFIRM_URL, {**parts, "token": "x" + parts["token"], "new_password": "Good-Pass-2027"}, format="json"
    )
    assert tampered.status_code == 400
    bad_uid = api_client.post(CONFIRM_URL, {**parts, "uid": "!!", "new_password": "Good-Pass-2027"}, format="json")
    assert bad_uid.status_code == 400
    assert User.objects.get(pk=user.pk).check_password(DEFAULT_PASSWORD)


def test_new_staff_get_a_set_password_email(api_client, django_capture_on_commit_callbacks):
    api_client.force_authenticate(AdminFactory())
    with django_capture_on_commit_callbacks(execute=True):
        response = api_client.post(
            "/api/staff/", {"first_name": "Neema", "email": "neema@tcta.co.tz", "staff_role": "EDITOR"}, format="json"
        )
    assert response.status_code == 201
    assert response.json()["temporary_password"]  # still shown once, as a fallback
    message = mail.outbox[0]
    assert message.subject == "Your TCTA staff account"
    assert "&welcome=1" in message.body
    assert "http://localhost:5173/admin" in message.body
