"""Admin › Settings: TCTA's contact details on the website, the email status and the test email."""

import smtplib
from unittest import mock

import pytest
from django.core import mail

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import SiteSettings

pytestmark = pytest.mark.django_db

SITE = "/api/site/"
EMAIL = "/api/site/email/"
TEST = "/api/site/email/test/"
GROUP = "/api/site/members-group/"


def test_anyone_reads_the_defaults_shown_on_the_website(api_client):
    response = api_client.get(SITE)
    assert response.status_code == 200
    assert response.json() == {
        "organization_name": "TCTA Limited",
        "contact_email": "info@tcta.co.tz",
        "phone": "",
        "whatsapp": "+255 757 123 456",
        "address": "P.O. Box 738\nMtwara, Tanzania",
        "chairperson_name": "",
        "secretary_name": "",
    }


def test_admin_edits_the_contact_details(api_client):
    admin = AdminFactory()
    api_client.force_authenticate(admin)
    response = api_client.patch(SITE, {"phone": "+255 23 233 3000", "whatsapp": ""}, format="json")
    assert response.status_code == 200
    assert response.json()["phone"] == "+255 23 233 3000"
    row = SiteSettings.current()
    assert row.whatsapp == ""
    assert row.updated_by == admin


@pytest.mark.parametrize(
    ("changes", "field"),
    [
        ({"organization_name": "  "}, "organization_name"),
        ({"contact_email": "not-an-email"}, "contact_email"),
        ({"phone": "call us"}, "phone"),
        ({"whatsapp": "0754 000 000"}, "whatsapp"),
        ({"whatsapp": "+255 75"}, "whatsapp"),
    ],
)
def test_bad_details_are_refused(api_client, changes, field):
    api_client.force_authenticate(AdminFactory())
    response = api_client.patch(SITE, changes, format="json")
    assert response.status_code == 400
    assert field in response.json()


def test_members_and_visitors_cannot_edit(api_client):
    assert api_client.patch(SITE, {"phone": "+255 1"}, format="json").status_code == 401
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.patch(SITE, {"phone": "+255 23 233 3000"}, format="json").status_code == 403
    assert api_client.get(EMAIL).status_code == 403
    assert api_client.post(TEST).status_code == 403


def test_admin_sets_the_members_group_link_which_stays_private(api_client):
    api_client.force_authenticate(AdminFactory())
    link = "https://chat.whatsapp.com/AbC123xyz"
    assert api_client.patch(GROUP, {"members_group_link": f" {link} "}, format="json").json() == {
        "members_group_link": link
    }
    assert api_client.get(GROUP).json() == {"members_group_link": link}
    assert "members_group_link" not in api_client.get(SITE).json()

    refused = api_client.patch(GROUP, {"members_group_link": "https://example.com/group"}, format="json")
    assert "members_group_link" in refused.json()

    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(GROUP).status_code == 403


def test_email_status_never_includes_the_password(api_client, settings):
    settings.EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    settings.EMAIL_HOST, settings.EMAIL_PORT, settings.EMAIL_USE_TLS = "mail.tcta.co.tz", 587, True
    settings.EMAIL_HOST_USER, settings.EMAIL_HOST_PASSWORD = "info@tcta.co.tz", "s3cret-value"
    settings.TCTA_NOTIFY_EMAILS = ["info@tcta.co.tz"]
    api_client.force_authenticate(AdminFactory())
    response = api_client.get(EMAIL)
    assert response.status_code == 200
    data = response.json()
    assert data["delivery"] == "SMTP"
    assert (data["host"], data["port"], data["security"]) == ("mail.tcta.co.tz", 587, "TLS")
    assert data["notify_emails"] == ["info@tcta.co.tz"]
    assert "s3cret-value" not in response.content.decode()


def test_email_status_without_a_mail_server(api_client, settings):
    settings.EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
    api_client.force_authenticate(AdminFactory())
    data = api_client.get(EMAIL).json()
    assert data["delivery"] == "LOG"
    assert data["host"] == "" and data["port"] is None


def test_test_email_goes_to_the_signed_in_admin(api_client):
    api_client.force_authenticate(AdminFactory(email="amina@tcta.co.tz"))
    response = api_client.post(TEST)
    assert response.status_code == 200
    assert response.json()["sent_to"] == "amina@tcta.co.tz"
    assert len(mail.outbox) == 1
    assert mail.outbox[0].to == ["amina@tcta.co.tz"]
    assert mail.outbox[0].subject == "Test email from the TCTA website"


@pytest.mark.parametrize(
    ("error", "expected"),
    [
        (smtplib.SMTPAuthenticationError(535, b"bad credentials"), "username or password"),
        (ConnectionRefusedError("refused"), "Could not reach the mail server"),
        (TimeoutError("timed out"), "Could not reach the mail server"),
        (smtplib.SMTPDataError(554, b"rejected"), "answered"),
    ],
)
def test_a_failed_test_email_says_why(api_client, error, expected):
    api_client.force_authenticate(AdminFactory())
    with mock.patch("django.core.mail.EmailMessage.send", side_effect=error):
        response = api_client.post(TEST)
    assert response.status_code == 502
    assert expected in response.json()["detail"]
