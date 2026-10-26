"""Admin › Messages beyond the basics: address checks, refused emails, two admins at once, saved replies."""

import smtplib
from datetime import timedelta
from types import SimpleNamespace
from unittest import mock

import dns.resolver
import pytest
from django.core import mail
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import ContactMessage, ContactReply, ReplyTemplate
from apps.email_check import domain_problem

pytestmark = pytest.mark.django_db

MANAGE = "/api/contact/manage/"
TEMPLATES = "/api/contact/templates/"


def fake_dns(records: dict):
    """A resolver answering from `records`: {(domain, kind): [exchanges] | "nxdomain" | "timeout"}."""

    def resolve(self, domain, kind):
        answer = records.get((domain, kind), [])
        if answer == "nxdomain":
            raise dns.resolver.NXDOMAIN
        if answer == "timeout":
            raise dns.resolver.LifetimeTimeout
        if not answer:
            raise dns.resolver.NoAnswer
        return [SimpleNamespace(exchange=exchange) for exchange in answer]

    return mock.patch.object(dns.resolver.Resolver, "resolve", resolve)


@pytest.fixture
def check_domains(settings):
    settings.EMAIL_DOMAIN_CHECK = True


def message(**fields) -> ContactMessage:
    return ContactMessage.objects.create(
        **{"name": "Amina", "email": "amina@example.com", "subject": "GENERAL", "message": "Hi", **fields}
    )


class TestDomainCheck:
    def test_a_domain_with_mail_servers_is_fine(self, check_domains):
        with fake_dns({("gmail.com", "MX"): ["gmail-smtp-in.l.google.com."]}):
            assert domain_problem("amina@gmail.com") == ""

    def test_a_mistyped_domain_is_explained_with_a_suggestion(self, check_domains):
        with fake_dns({("gmial.com", "MX"): "nxdomain"}):
            problem = domain_problem("amina@gmial.com")
        assert problem == (
            "This address can't receive email: the domain gmial.com doesn't exist. Did you mean amina@gmail.com?"
        )

    def test_a_domain_without_mx_falls_back_to_its_address(self, check_domains):
        with fake_dns({("small.co.tz", "A"): ["1.2.3.4"]}):
            assert domain_problem("info@small.co.tz") == ""
        with fake_dns({}):
            assert "small.co.tz can't receive email" in domain_problem("info@small.co.tz")

    def test_a_null_mx_means_no_email(self, check_domains):
        with fake_dns({("nomail.example", "MX"): ["."]}):
            assert "doesn't accept email" in domain_problem("a@nomail.example")

    def test_a_dns_failure_never_blocks(self, check_domains):
        with fake_dns({("slow.example", "MX"): "timeout"}):
            assert domain_problem("a@slow.example") == ""

    def test_it_is_off_when_disabled(self, settings):
        settings.EMAIL_DOMAIN_CHECK = False
        with fake_dns({("gmial.com", "MX"): "nxdomain"}):
            assert domain_problem("a@gmial.com") == ""


def test_the_contact_form_asks_visitors_to_fix_a_mistyped_address(api_client, check_domains):
    form = {"name": "Amina", "email": "amina@gmial.com", "subject": "GENERAL", "message": "Hi"}
    with fake_dns({("gmial.com", "MX"): "nxdomain"}):
        response = api_client.post("/api/contact/", form, format="json")
    assert response.status_code == 400
    assert "Did you mean amina@gmail.com? Please check it." in response.json()["email"][0]
    assert not ContactMessage.objects.exists()


def test_a_reply_to_an_address_that_cannot_receive_email_is_not_sent(api_client, check_domains):
    contact = message(email="amina@gmial.com")
    api_client.force_authenticate(AdminFactory())
    with fake_dns({("gmial.com", "MX"): "nxdomain"}):
        response = api_client.post(f"{MANAGE}{contact.id}/reply/", {"body": "Hello"}, format="json")
    assert response.status_code == 400
    assert response.json()["detail"].startswith("Not sent. This address can't receive email")
    assert not mail.outbox
    assert not contact.replies.exists()


def test_the_mail_servers_reason_for_refusing_an_address_is_shown(api_client):
    contact = message(email="nobody@tcta.co.tz")
    api_client.force_authenticate(AdminFactory())
    refused = smtplib.SMTPRecipientsRefused({"nobody@tcta.co.tz": (550, b"No such user here")})
    with mock.patch("django.core.mail.EmailMessage.send", side_effect=refused):
        response = api_client.post(f"{MANAGE}{contact.id}/reply/", {"body": "Hello"}, format="json")
    assert response.status_code == 400
    assert response.json()["detail"] == "Not sent. The mail server refused nobody@tcta.co.tz: No such user here"
    assert not contact.replies.exists()


def test_a_second_admin_is_stopped_when_someone_replied_meanwhile(api_client):
    contact = message()
    ContactReply.objects.create(contact_message=contact, body="First", sent_by=AdminFactory(first_name="Juma"))
    api_client.force_authenticate(AdminFactory())
    reply = f"{MANAGE}{contact.id}/reply/"

    response = api_client.post(reply, {"body": "Second", "replies_seen": 0}, format="json")
    assert response.status_code == 409
    assert response.json()["detail"].startswith("Juma ")
    assert "while you were writing" in response.json()["detail"]
    assert not mail.outbox

    assert api_client.post(reply, {"body": "Second", "replies_seen": 1}, format="json").status_code == 201
    assert contact.replies.count() == 2


def test_messages_deleted_long_ago_are_removed_for_good(api_client, settings):
    settings.DELETED_MESSAGES_DAYS = 30
    old = message(deleted_at=timezone.now() - timedelta(days=31))
    recent = message(deleted_at=timezone.now() - timedelta(days=29))
    kept = message()
    api_client.force_authenticate(AdminFactory())

    ids = [row["id"] for row in api_client.get(MANAGE).json()]
    assert sorted(ids) == sorted([recent.id, kept.id])
    assert not ContactMessage.objects.filter(pk=old.pk).exists()


def test_admins_keep_saved_replies(api_client):
    admin = AdminFactory()
    api_client.force_authenticate(admin)
    created = api_client.post(TEMPLATES, {"title": " Membership ", "body": "Dear {name}, ..."}, format="json")
    assert created.status_code == 201
    assert created.json()["title"] == "Membership"
    template = ReplyTemplate.objects.get()
    assert template.updated_by == admin

    detail = f"{TEMPLATES}{template.id}/"
    assert api_client.patch(detail, {"body": "Updated"}, format="json").json()["body"] == "Updated"
    assert api_client.get(TEMPLATES).json() == [{"id": template.id, "title": "Membership", "body": "Updated"}]
    assert api_client.post(TEMPLATES, {"title": " ", "body": "x"}, format="json").status_code == 400
    assert api_client.delete(detail).status_code == 204
    assert not ReplyTemplate.objects.exists()


def test_members_cannot_use_saved_replies(api_client):
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.get(TEMPLATES).status_code == 403
