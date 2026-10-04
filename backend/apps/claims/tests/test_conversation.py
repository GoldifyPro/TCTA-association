from datetime import timedelta

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.claims.models import Claim, ClaimAttachment

pytestmark = pytest.mark.django_db

URL = "/api/claims/"
MINE_URL = "/api/claims/mine/"
PDF = b"%PDF-1.4 weighbridge ticket"


def upload(name="ticket.pdf", content=PDF):
    return SimpleUploadedFile(name, content)


def lodge_with_files(api_client, *files):
    body = {"type": "QUANTITY_SHORTAGE", "description": "Short by 2 tonnes.", "files": list(files)}
    return api_client.post(URL, body, format="multipart")


@pytest.fixture
def member(api_client):
    trader = TraderFactory()
    api_client.force_authenticate(trader.user)
    return trader.user


@pytest.fixture
def admin():
    return AdminFactory()


class TestAttachments:
    def test_member_lodges_a_claim_with_evidence(self, api_client, member):
        response = lodge_with_files(api_client, upload("ticket.pdf"), upload("photo.JPG", b"\xff\xd8jpeg"))

        assert response.status_code == 201
        body = response.json()
        assert [(a["name"], a["size"]) for a in body["attachments"]] == [("ticket.pdf", len(PDF)), ("photo.JPG", 6)]
        stored = ClaimAttachment.objects.first().file.name
        assert stored.startswith(f"claims/{body['id']}/")
        assert "ticket" not in stored

    def test_rejects_wrong_types_too_many_and_too_large_files_without_saving_anything(self, api_client, member):
        assert lodge_with_files(api_client, upload("script.html", b"<script>")).json()["files"] == [
            "script.html: only PDF, JPEG and PNG files can be attached."
        ]
        assert lodge_with_files(api_client, *[upload(f"{i}.pdf") for i in range(6)]).status_code == 400
        big = upload("big.pdf", b"0" * (10 * 1024 * 1024 + 1))
        assert lodge_with_files(api_client, big).json()["files"] == ["big.pdf: files must be 10MB or smaller."]
        assert not Claim.objects.exists()

    def test_owner_and_admins_download_with_the_right_type_others_cannot(self, api_client, member, admin):
        attachment_id = lodge_with_files(api_client, upload()).json()["attachments"][0]["id"]
        url = f"{URL}attachments/{attachment_id}/"

        response = api_client.get(url)
        assert response.status_code == 200
        assert response["Content-Type"] == "application/pdf"
        assert b"".join(response.streaming_content) == PDF

        api_client.force_authenticate(admin)
        assert api_client.get(url).status_code == 200
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(url).status_code == 404
        api_client.force_authenticate(None)
        assert api_client.get(url).status_code == 401

    def test_admin_sees_the_files_in_the_history(self, api_client, member, admin):
        lodge_with_files(api_client, upload())
        api_client.force_authenticate(admin)

        lodged = api_client.get(URL).json()[0]["history"][0]

        assert [a["name"] for a in lodged["attachments"]] == ["ticket.pdf"]


class TestMemberReplies:
    @pytest.fixture
    def claim(self, api_client, member):
        return lodge_with_files(api_client).json()["id"]

    def reply(self, api_client, claim, **body):
        return api_client.post(f"{URL}{claim}/replies/", body, format="multipart")

    def test_member_replies_with_a_message_and_files(self, api_client, claim):
        response = self.reply(api_client, claim, message="Here is the ticket.", files=[upload()])

        assert response.status_code == 201
        (sent,) = response.json()["messages"]
        assert (sent["message"], sent["from_member"]) == ("Here is the ticket.", True)
        assert [a["name"] for a in sent["attachments"]] == ["ticket.pdf"]

    def test_conversation_interleaves_tcta_and_member_in_order(self, api_client, member, admin, claim):
        api_client.force_authenticate(admin)
        api_client.post(f"{URL}{claim}/history/", {"message": "Please send the ticket."}, format="json")
        api_client.post(f"{URL}{claim}/history/", {"note": "Internal"}, format="json")
        api_client.force_authenticate(member)
        self.reply(api_client, claim, files=[upload()])

        messages = api_client.get(MINE_URL).json()[0]["messages"]

        assert [(m["from_member"], m["message"]) for m in messages] == [
            (False, "Please send the ticket."),
            (True, ""),
        ]

    def test_empty_reply_is_rejected(self, api_client, claim):
        assert self.reply(api_client, claim, message="  ").status_code == 400

    def test_members_can_only_reply_on_their_own_claims(self, api_client, claim):
        api_client.force_authenticate(TraderFactory().user)
        assert self.reply(api_client, claim, message="Hi").status_code == 404
        api_client.force_authenticate(AdminFactory())
        assert self.reply(api_client, claim, message="Hi").status_code == 403


class TestNewResponses:
    def test_a_response_is_new_until_the_member_opens_my_claims(self, api_client, member, admin):
        claim = lodge_with_files(api_client).json()["id"]
        api_client.force_authenticate(admin)
        api_client.post(f"{URL}{claim}/history/", {"note": "Internal only"}, format="json")
        api_client.force_authenticate(member)
        assert api_client.get(MINE_URL).json()[0]["has_new_response"] is False

        api_client.force_authenticate(admin)
        api_client.post(f"{URL}{claim}/history/", {"message": "We are on it."}, format="json")
        api_client.force_authenticate(member)
        assert api_client.get(MINE_URL).json()[0]["has_new_response"] is True

        assert api_client.post(f"{MINE_URL}seen/").status_code == 204
        assert api_client.get(MINE_URL).json()[0]["has_new_response"] is False

    def test_the_members_own_reply_is_never_new_to_them(self, api_client, member):
        claim = lodge_with_files(api_client).json()["id"]
        Claim.objects.update(member_seen_at=timezone.now() - timedelta(days=1))

        api_client.post(f"{URL}{claim}/replies/", {"message": "More info"}, format="multipart")

        assert api_client.get(MINE_URL).json()[0]["has_new_response"] is False
