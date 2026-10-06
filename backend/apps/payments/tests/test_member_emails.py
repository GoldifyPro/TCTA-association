"""Emails to members: claim updates, renewal results and renewal reminders."""

from datetime import date, timedelta
from io import StringIO

import pytest
from django.core import mail
from django.core.management import call_command
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.claims.models import Claim
from apps.payments.models import Receipt, RenewalReminder
from apps.payments.renewals import send_reminders

pytestmark = pytest.mark.django_db


def ends_in(days: int) -> date:
    return timezone.localdate() + timedelta(days=days)


@pytest.fixture
def emails_from(django_capture_on_commit_callbacks):
    """Runs something and returns the emails it sent."""

    def run(action):
        mail.outbox.clear()
        with django_capture_on_commit_callbacks(execute=True):
            action()
        return list(mail.outbox)

    return run


class TestClaimUpdates:
    def lodge(self):
        trader = TraderFactory(business_name="Coastal Cashew Traders Ltd")
        return Claim.objects.create(trader=trader, type=Claim.Type.QUALITY_ISSUE, description="Grading did not match.")

    def act(self, api_client, claim, **body):
        api_client.force_authenticate(AdminFactory())
        return api_client.post(f"/api/claims/{claim.claim_id}/history/", body, format="json")

    def test_a_response_and_a_new_status_are_emailed_to_the_member(self, api_client, emails_from):
        claim = self.lodge()
        sent = emails_from(
            lambda: self.act(api_client, claim, status="UNDER_REVIEW", message="We are checking the lot.")
        )
        assert len(sent) == 1
        assert sent[0].to == [claim.trader.user.email]
        assert sent[0].subject == f"TCTA replied on your claim {claim.claim_id}"
        assert "We are checking the lot." in sent[0].body
        assert "Status: Under review" in sent[0].body

        status_only = emails_from(lambda: self.act(api_client, claim, status="RESOLVED"))
        assert status_only[0].subject == f"TCTA updated your claim {claim.claim_id}"

    def test_internal_notes_stay_internal(self, api_client, emails_from):
        claim = self.lodge()
        assert emails_from(lambda: self.act(api_client, claim, note="Call the warehouse first.")) == []


class TestRenewalResults:
    def receipt(self, trader):
        return Receipt.objects.create(
            trader=trader, method="MPESA", reference="QK7", amount=1_000_000, paid_on=timezone.localdate(), name="r.pdf"
        )

    def review(self, api_client, trader, receipt, decision, **body):
        api_client.force_authenticate(AdminFactory())
        return api_client.post(
            f"/api/traders/{trader.member_id}/renewals/{receipt.id}/{decision}/", body, format="json"
        )

    def test_confirming_tells_the_member_the_new_end_date(self, api_client, emails_from):
        trader = TraderFactory(valid_until=ends_in(10))
        receipt = self.receipt(trader)
        sent = emails_from(lambda: self.review(api_client, trader, receipt, "confirm"))
        trader.refresh_from_db()
        assert sent[0].to == [trader.user.email]
        end = trader.valid_until
        assert sent[0].subject == f"Your TCTA membership is renewed until {end.day} {end:%B %Y}"
        assert "TZS 1,000,000" in sent[0].body

    def test_a_rejected_receipt_tells_the_member_why(self, api_client, emails_from):
        trader = TraderFactory(valid_until=ends_in(10))
        receipt = self.receipt(trader)
        sent = emails_from(lambda: self.review(api_client, trader, receipt, "reject", reason="Wrong account."))
        assert sent[0].subject == "TCTA could not confirm your payment receipt"
        assert "Reason: Wrong account." in sent[0].body
        assert "/dashboard" in sent[0].body


class TestRenewalReminders:
    @pytest.mark.parametrize(
        ("days_left", "kind", "subject"),
        [
            (45, "OPEN", "Renew your TCTA membership before"),
            (10, "SOON", "Reminder: your TCTA membership ends on"),
            (-3, "ENDED", "Your TCTA membership ended on"),
            (-40, "LAPSED", "Renew your TCTA membership to use the member portal"),
        ],
    )
    def test_the_reminder_due_goes_out_once(self, emails_from, days_left, kind, subject):
        trader = TraderFactory(valid_until=ends_in(days_left))
        sent = emails_from(send_reminders)
        assert [m.to for m in sent] == [[trader.user.email]]
        assert sent[0].subject.startswith(subject)
        assert "TZS 1,000,000" in sent[0].body
        assert RenewalReminder.objects.get().kind == kind

        assert emails_from(send_reminders) == []  # not again the next day

    def test_no_reminder_while_current_waiting_or_not_active(self, emails_from):
        TraderFactory(valid_until=ends_in(200))
        TraderFactory(valid_until=ends_in(5), status="SUSPENDED")
        waiting = TraderFactory(valid_until=ends_in(5))
        Receipt.objects.create(
            trader=waiting, method="BANK", reference="X", amount=1, paid_on=timezone.localdate(), name="r.pdf"
        )
        assert emails_from(send_reminders) == []

    def test_a_renewal_starts_the_reminders_again_for_the_new_end_date(self, emails_from):
        trader = TraderFactory(valid_until=ends_in(10))
        emails_from(send_reminders)
        trader.valid_until = ends_in(30)
        trader.save()
        assert len(emails_from(send_reminders)) == 1
        assert RenewalReminder.objects.count() == 2

    def test_the_daily_command_reports_how_many_it_sent(self, django_capture_on_commit_callbacks):
        TraderFactory(valid_until=ends_in(10))
        out = StringIO()
        with django_capture_on_commit_callbacks(execute=True):
            call_command("send_renewal_reminders", stdout=out)
        assert out.getvalue().strip() == "Sent 1 renewal reminder."
        assert len(mail.outbox) == 1
