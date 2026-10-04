import pytest
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory, UserFactory
from apps.claims.models import Claim, ClaimEvent

pytestmark = pytest.mark.django_db

URL = "/api/claims/"
MINE_URL = "/api/claims/mine/"


def lodge(api_client, **overrides):
    body = {"type": "QUALITY_ISSUE", "description": "Grading did not match.", "details": "Lot 14, Mtwara.", **overrides}
    return api_client.post(URL, body, format="json")


class TestLodgeClaim:
    def test_member_lodges_a_claim(self, api_client):
        trader = TraderFactory(business_name="Coastal Cashew Traders Ltd")
        api_client.force_authenticate(trader.user)

        response = lodge(api_client)

        year = timezone.localdate().year
        assert response.status_code == 201
        assert response.json() == {
            "id": f"TCTA-CLM-{year}-00001",
            "member_id": trader.member_id,
            "member_name": "Coastal Cashew Traders Ltd",
            "type": "QUALITY_ISSUE",
            "status": "SUBMITTED",
            "description": "Grading did not match.",
            "details": "Lot 14, Mtwara.",
            "attachments": [],
            "messages": [],
            "has_new_response": False,
            "submitted_at": timezone.localdate().isoformat(),
        }

    def test_claim_ids_follow_on_and_details_are_optional(self, api_client):
        api_client.force_authenticate(TraderFactory().user)
        lodge(api_client)

        response = api_client.post(URL, {"type": "FRAUD", "description": "Fake receipt."}, format="json")

        assert response.status_code == 201
        assert response.json()["id"].endswith("-00002")
        assert response.json()["details"] == ""

    def test_member_cannot_set_status_or_write_history(self, api_client):
        api_client.force_authenticate(TraderFactory().user)

        response = lodge(api_client, status="RESOLVED", messages=[{"message": "Done"}])

        assert (response.json()["status"], response.json()["messages"]) == ("SUBMITTED", [])

    def test_lodging_starts_the_history(self, api_client):
        trader = TraderFactory()
        api_client.force_authenticate(trader.user)

        lodge(api_client)

        event = ClaimEvent.objects.get()
        assert (event.author, event.status_from, event.status_to) == (trader.user, "", "SUBMITTED")

    def test_rejects_missing_description_and_unknown_type(self, api_client):
        api_client.force_authenticate(TraderFactory().user)

        response = lodge(api_client, type="LATE_PAYMENT", description="")

        assert response.status_code == 400
        assert set(response.json()) == {"type", "description"}
        assert not Claim.objects.exists()

    def test_member_account_without_profile_is_refused(self, api_client):
        api_client.force_authenticate(UserFactory())
        assert lodge(api_client).status_code == 403

    def test_admins_and_anonymous_users_cannot_lodge(self, api_client):
        assert lodge(api_client).status_code == 401
        api_client.force_authenticate(AdminFactory())
        assert lodge(api_client).status_code == 403


class TestClaimLists:
    def test_member_sees_only_their_own_claims_newest_first(self, api_client):
        mine, other = TraderFactory(), TraderFactory()
        api_client.force_authenticate(other.user)
        lodge(api_client)
        api_client.force_authenticate(mine.user)
        lodge(api_client, description="First")
        lodge(api_client, description="Second")

        response = api_client.get(MINE_URL)

        assert response.status_code == 200
        assert [c["description"] for c in response.json()] == ["Second", "First"]

    def test_admin_sees_every_claim(self, api_client):
        for trader in (TraderFactory(), TraderFactory()):
            api_client.force_authenticate(trader.user)
            lodge(api_client)
        api_client.force_authenticate(AdminFactory())

        response = api_client.get(URL)

        assert response.status_code == 200
        assert len(response.json()) == 2

    def test_members_cannot_list_every_claim_and_admins_have_no_mine(self, api_client):
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(URL).status_code == 403
        api_client.force_authenticate(AdminFactory())
        assert api_client.get(MINE_URL).status_code == 403


class TestClaimHistory:
    @pytest.fixture
    def claim(self, api_client):
        api_client.force_authenticate(TraderFactory(business_name="Coastal Cashew Traders Ltd").user)
        claim_id = lodge(api_client).json()["id"]
        api_client.force_authenticate(AdminFactory(first_name="Amina", last_name="Said"))
        return claim_id

    def act(self, api_client, claim, **body):
        return api_client.post(f"{URL}{claim}/history/", body, format="json")

    def test_admin_changes_status_writes_and_notes_in_one_entry(self, api_client, claim):
        response = self.act(
            api_client, claim, status="IN_PROGRESS", message=" Contacted the warehouse. ", note="Call back"
        )

        assert response.status_code == 201
        body = response.json()
        assert body["status"] == "IN_PROGRESS"
        lodged, handled = body["history"]
        assert (lodged["author"], lodged["by_member"], lodged["status_to"]) == (
            "Coastal Cashew Traders Ltd",
            True,
            "SUBMITTED",
        )
        assert lodged["status_from"] is None
        assert {k: handled[k] for k in ["author", "by_member", "status_from", "status_to", "message", "note"]} == {
            "author": "Amina Said",
            "by_member": False,
            "status_from": "SUBMITTED",
            "status_to": "IN_PROGRESS",
            "message": "Contacted the warehouse.",
            "note": "Call back",
        }
        assert body["messages"] == [
            {"message": "Contacted the warehouse.", "sent_at": handled["at"], "from_member": False, "attachments": []}
        ]

    def test_entries_accumulate_and_nothing_is_overwritten(self, api_client, claim):
        self.act(api_client, claim, message="First reply")
        self.act(api_client, claim, note="Internal only")
        body = self.act(api_client, claim, status="RESOLVED", message="Settled").json()

        assert [e["message"] for e in body["history"]] == ["", "First reply", "", "Settled"]
        assert [m["message"] for m in body["messages"]] == ["First reply", "Settled"]

    def test_setting_the_same_status_is_not_a_change(self, api_client, claim):
        response = self.act(api_client, claim, status="SUBMITTED", message="", note="  ")

        assert response.status_code == 400
        assert ClaimEvent.objects.count() == 1

    def test_member_sees_messages_but_never_notes_or_history(self, api_client, claim):
        self.act(api_client, claim, message="Resolved with the buyer.", note="Buyer paid 3% less")
        api_client.force_authenticate(Claim.objects.get().trader.user)

        row = api_client.get(MINE_URL).json()[0]

        assert [m["message"] for m in row["messages"]] == ["Resolved with the buyer."]
        assert "history" not in row
        assert "Buyer paid" not in str(row)

    def test_admin_list_includes_the_history(self, api_client, claim):
        self.act(api_client, claim, note="Checked")

        rows = api_client.get(URL).json()

        assert [e["note"] for e in rows[0]["history"]] == ["", "Checked"]

    def test_rejects_unknown_status_and_missing_claim(self, api_client, claim):
        assert self.act(api_client, claim, status="CLOSED").status_code == 400
        assert self.act(api_client, "TCTA-CLM-1999-00001", note="x").status_code == 404

    def test_members_cannot_add_to_the_history(self, api_client, claim):
        api_client.force_authenticate(Claim.objects.get().trader.user)
        assert self.act(api_client, claim, status="RESOLVED").status_code == 403
