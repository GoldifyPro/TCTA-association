import json
from itertools import count

import pytest
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework.throttling import ScopedRateThrottle

from apps.accounts.tests.factories import AdminFactory, TraderFactory, UserFactory
from apps.traders.models import Application

pytestmark = pytest.mark.django_db

URL = "/api/traders/applications/"
PDF = b"%PDF-1.4 document"


_uploads = count()


def pdf(name="doc.pdf", content=None):
    # Each upload is a different file unless a test says otherwise, as with real applicants.
    return SimpleUploadedFile(name, content or PDF + str(next(_uploads)).encode())


def form(**overrides):
    data = {
        "company_name": "Coastal Cashew Traders Ltd",
        "brela_number": "BRELA-123",
        "tin_number": "TIN-456",
        "location": "Mtwara",
        "contact_phone": "+255 654 321 098",
        "contact_email": "Info@Coastal.tz",
        "directors": json.dumps([{"name": "Ahmed Hassan", "contact": "+255 700 000 001"}]),
        "doc_cert": pdf("cert.pdf"),
        "doc_tin": pdf("tin.pdf"),
        "doc_license": pdf("license.pdf"),
        "doc_dir_id": pdf("id.pdf"),
    }
    data.update(overrides)
    return {k: v for k, v in data.items() if v is not None}


def submit(api_client, **overrides):
    return api_client.post(URL, form(**overrides), format="multipart")


@pytest.fixture
def admin(api_client):
    user = AdminFactory(first_name="Amina", last_name="Said")
    return user


@pytest.fixture
def application(api_client):
    return Application.objects.get(application_id=submit(api_client).json()["application_id"])


def as_admin(api_client, admin):
    api_client.force_authenticate(admin)
    return api_client


class TestSubmit:
    def test_anyone_can_apply_and_gets_an_application_number(self, api_client):
        photo = SimpleUploadedFile("ahmed.jpg", b"\xff\xd8jpeg")

        response = submit(api_client, director_photo_0=photo, doc_other=pdf("other.pdf"))

        assert response.status_code == 201
        year = timezone.localdate().year
        assert response.json()["application_id"] == f"TCTA-APP-{year}-00001"
        assert response.json()["status"] == "SUBMITTED"
        application = Application.objects.get()
        assert application.contact_email == "info@coastal.tz"
        assert application.documents.count() == 5
        assert application.directors.get().photo.name.startswith(f"applications/TCTA-APP-{year}-00001/")
        assert application.events.get().action == "SUBMITTED"

    def test_requires_the_four_documents_an_email_and_complete_directors(self, api_client):
        response = submit(
            api_client,
            doc_license=None,
            contact_email="",
            directors=json.dumps([{"name": "Ahmed", "contact": ""}]),
        )

        assert response.status_code == 400
        errors = response.json()
        assert set(errors) == {"contact_email", "directors"}
        assert not Application.objects.exists()

        response = submit(api_client, doc_license=None, doc_tin=SimpleUploadedFile("tin.exe", b"x"))
        assert response.json() == {
            "doc_tin": ["tin.exe: only PDF, JPEG and PNG files can be attached."],
            "doc_license": ["Upload the Business License."],
        }

    def test_director_photos_must_be_small_images(self, api_client):
        response = submit(api_client, director_photo_0=pdf("photo.pdf"))
        assert response.json() == {"director_photo_0": ["photo.pdf: only JPEG and PNG photos can be uploaded."]}

    def test_is_rate_limited_per_address(self, api_client, monkeypatch):
        rates = {**ScopedRateThrottle.THROTTLE_RATES, "applications": "2/hour"}
        monkeypatch.setattr(ScopedRateThrottle, "THROTTLE_RATES", rates)
        cache.clear()
        assert submit(api_client).status_code == 201
        assert submit(api_client).status_code == 201
        assert submit(api_client).status_code == 429

    def test_a_stale_login_token_does_not_get_in_the_way(self, api_client):
        api_client.credentials(HTTP_AUTHORIZATION="Bearer expired-token")
        assert submit(api_client).status_code == 201


class TestStatusCheck:
    def test_applicant_checks_with_number_and_email(self, api_client, application):
        response = api_client.post(
            f"{URL}status/", {"application_id": application.application_id.lower(), "email": "INFO@coastal.tz"}
        )

        assert response.status_code == 200
        assert response.json()["status"] == "SUBMITTED"
        assert response.json()["company_name"] == "Coastal Cashew Traders Ltd"

    def test_wrong_email_or_number_gives_one_answer(self, api_client, application):
        wrong_email = api_client.post(
            f"{URL}status/", {"application_id": application.application_id, "email": "x@y.tz"}
        )
        wrong_number = api_client.post(
            f"{URL}status/", {"application_id": "TCTA-APP-1999-00001", "email": "info@coastal.tz"}
        )

        assert wrong_email.status_code == wrong_number.status_code == 404
        assert wrong_email.json() == wrong_number.json() == {"detail": "No application matches those details."}


class TestStatusByTin:
    def test_a_forgotten_number_can_be_replaced_by_the_tin_and_the_newest_wins(self, api_client):
        first = submit(api_client).json()["application_id"]
        second = submit(api_client).json()["application_id"]

        response = api_client.post(f"{URL}status/", {"email": "info@coastal.tz", "tin_number": "tin 456"})

        assert response.status_code == 200
        assert response.json()["application_id"] == second != first

    def test_the_tin_must_go_with_the_right_email(self, api_client):
        submit(api_client)
        response = api_client.post(f"{URL}status/", {"email": "someone@else.tz", "tin_number": "TIN-456"})
        assert response.status_code == 404

    def test_needs_a_number_or_a_tin(self, api_client):
        response = api_client.post(f"{URL}status/", {"email": "info@coastal.tz"})
        assert response.json() == {"non_field_errors": ["Enter your application number or your TIN number."]}


class TestReview:
    def test_admin_lists_applications_with_document_counts(self, api_client, admin, application):
        rows = as_admin(api_client, admin).get(URL).json()

        assert rows[0]["application_id"] == application.application_id
        assert (rows[0]["documents_submitted"], rows[0]["documents_required"], rows[0]["documents_checked"]) == (
            4,
            4,
            0,
        )
        assert (rows[0]["member_id"], rows[0]["activated_on"], rows[0]["rejection_reason"]) == (None, None, "")

    def test_approval_needs_every_required_document_checked(self, api_client, admin, application):
        client = as_admin(api_client, admin)
        approve = f"{URL}{application.application_id}/approve/"
        assert client.post(approve).json() == {"detail": "Check every required document before approving."}

        for document in application.documents.all():
            body = client.post(f"{URL}{application.application_id}/documents/{document.id}/check/", {"checked": True})
        assert body.json()["documents_checked"] == 4
        assert body.json()["documents"][0]["checked_by"] == "Amina Said"

        body = client.post(approve).json()

        assert body["status"] == "APPROVED"
        assert [e["action"] for e in body["history"]][-1] == "APPROVED"
        assert body["history"][0]["author"] == "Applicant"
        status = api_client.post(
            f"{URL}status/", {"application_id": application.application_id, "email": "info@coastal.tz"}
        )
        assert status.json()["status"] == "APPROVED"

    def test_reject_needs_a_reason_that_the_applicant_sees(self, api_client, admin, application):
        client = as_admin(api_client, admin)
        reject = f"{URL}{application.application_id}/reject/"
        assert client.post(reject, {"reason": " "}).status_code == 400

        client.post(reject, {"reason": "TIN certificate is unreadable. Please apply again."})

        status = api_client.post(
            f"{URL}status/", {"application_id": application.application_id, "email": "info@coastal.tz"}
        )
        assert status.json()["status"] == "REJECTED"
        assert status.json()["rejection_reason"] == "TIN certificate is unreadable. Please apply again."

    def test_a_rejected_applicant_can_apply_again(self, api_client, admin, application):
        as_admin(api_client, admin).post(f"{URL}{application.application_id}/reject/", {"reason": "Incomplete."})
        api_client.force_authenticate(None)

        assert submit(api_client).status_code == 201

    def test_only_admins_can_review(self, api_client, application):
        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(URL).status_code == 403
        assert api_client.get(f"{URL}{application.application_id}/").status_code == 403
        assert api_client.post(f"{URL}{application.application_id}/approve/").status_code == 403


class TestSameFile:
    def test_the_same_file_twice_is_marked_on_both_documents_and_flagged(self, api_client, admin):
        same = b"%PDF-1.4 one scan"
        submit(api_client, doc_cert=pdf("cert.pdf", same), doc_license=pdf("license.pdf", same))
        application = Application.objects.get()

        body = as_admin(api_client, admin).get(f"{URL}{application.application_id}/").json()

        marks = {doc["kind"]: doc["same_file_as"] for doc in body["documents"]}
        assert marks == {
            "CERT": ["Business License"],
            "TIN": [],
            "LICENSE": ["Certificate of Registration"],
            "DIRECTOR_ID": [],
        }
        assert "SAME_FILE" in [flag["kind"] for flag in body["flags"]]

    def test_a_file_from_another_application_is_named(self, api_client, admin):
        same = b"%PDF-1.4 borrowed certificate"
        submit(api_client, doc_cert=pdf("cert.pdf", same))
        first = Application.objects.get()
        submit(
            api_client,
            contact_email="other@example.tz",
            brela_number="B-2",
            tin_number="T-2",
            doc_tin=pdf("tin.pdf", same),
        )
        second = Application.objects.exclude(pk=first.pk).get()

        body = as_admin(api_client, admin).get(f"{URL}{second.application_id}/").json()

        tin = next(doc for doc in body["documents"] if doc["kind"] == "TIN")
        assert tin["same_file_as"] == [f"Certificate of Registration of {first.application_id}"]

    def test_it_is_only_a_warning(self, api_client, admin):
        same = b"%PDF-1.4 one scan"
        submit(api_client, doc_cert=pdf("cert.pdf", same), doc_license=pdf("license.pdf", same))
        application = Application.objects.get()
        client = as_admin(api_client, admin)
        for document in application.documents.all():
            client.post(f"{URL}{application.application_id}/documents/{document.id}/check/", {"checked": True})

        assert client.post(f"{URL}{application.application_id}/approve/").json()["status"] == "APPROVED"


class TestFlags:
    def check_all(self, client, application):
        for document in application.documents.all():
            client.post(f"{URL}{application.application_id}/documents/{document.id}/check/", {"checked": True})

    def test_an_application_from_a_blocked_member_is_flagged_and_cannot_be_approved(self, api_client, admin):
        TraderFactory(status="BLOCKED", tin_number="tin-456", business_name="Old Coastal")
        application = Application.objects.get(application_id=submit(api_client).json()["application_id"])
        client = as_admin(api_client, admin)
        self.check_all(client, application)

        detail = client.get(f"{URL}{application.application_id}/").json()

        assert [f["kind"] for f in detail["flags"]] == ["BLOCKED_MEMBER"]
        assert "by TIN" in detail["flags"][0]["message"]
        assert client.post(f"{URL}{application.application_id}/approve/").status_code == 400

    def test_existing_members_other_accounts_and_open_applications_are_flagged(self, api_client, admin):
        TraderFactory(user=UserFactory(email="info@coastal.tz"))
        AdminFactory(email="info@coastal.tz".replace("info", "admin"))
        first = submit(api_client).json()["application_id"]
        second = submit(api_client).json()["application_id"]

        kinds = [f["kind"] for f in as_admin(api_client, admin).get(f"{URL}{second}/").json()["flags"]]

        assert kinds == ["EXISTING_MEMBER", "OTHER_APPLICATION"]
        assert first != second

    def test_an_admin_account_with_the_email_blocks_approval(self, api_client, admin):
        AdminFactory(email="info@coastal.tz")
        application_id = submit(api_client).json()["application_id"]

        kinds = [f["kind"] for f in as_admin(api_client, admin).get(f"{URL}{application_id}/").json()["flags"]]

        assert kinds == ["EMAIL_IN_USE"]


class TestFiles:
    def test_admins_open_documents_and_photos_nobody_else_can(self, api_client, admin):
        photo = SimpleUploadedFile("ahmed.png", b"\x89PNG")
        application_id = submit(api_client, director_photo_0=photo).json()["application_id"]
        detail = as_admin(api_client, admin).get(f"{URL}{application_id}/").json()
        document_url = f"{URL}documents/{detail['documents'][0]['id']}/"
        photo_url = f"{URL}photos/{detail['directors'][0]['id']}/"

        response = api_client.get(document_url)
        assert response["Content-Type"] == "application/pdf"
        assert b"".join(response.streaming_content).startswith(PDF)
        assert api_client.get(photo_url)["Content-Type"] == "image/png"

        api_client.force_authenticate(TraderFactory().user)
        assert api_client.get(document_url).status_code == 403
        api_client.force_authenticate(None)
        assert api_client.get(document_url).status_code == 401
