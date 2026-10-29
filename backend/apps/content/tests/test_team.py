"""The Team page: kept by admins, shown to everyone, and the source of the certificates' signature names."""

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.accounts.tests.factories import AdminFactory, TraderFactory
from apps.content.models import TeamMember

pytestmark = pytest.mark.django_db

PUBLIC = "/api/team/"
MANAGE = "/api/team/manage/"

PNG = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89"
    b"\x00\x00\x00\rIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82"
)


def test_the_page_starts_with_the_posts_it_showed_before(api_client):
    body = api_client.get(PUBLIC).json()
    assert [(m["group"], m["role"]) for m in body][:3] == [
        ("LEADERSHIP", "Chairperson"),
        ("LEADERSHIP", "General Secretary"),
        ("LEADERSHIP", "Treasurer"),
    ]
    assert len(body) == 8


def test_admin_fills_in_a_name_and_photo_and_it_signs_the_certificates(api_client):
    chair = TeamMember.objects.get(role="Chairperson")
    api_client.force_authenticate(AdminFactory())

    response = api_client.patch(
        f"{MANAGE}{chair.pk}/",
        {"name": " Amina Said ", "photo": SimpleUploadedFile("amina.png", PNG, content_type="image/png")},
        format="multipart",
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Amina Said"
    photo = api_client.get(response.json()["photo_url"])
    assert photo.status_code == 200 and photo["Content-Type"] == "image/png"
    assert api_client.get("/api/site/").json()["chairperson_name"] == "Amina Said"


def test_only_one_person_signs_as_each_title(api_client):
    api_client.force_authenticate(AdminFactory())
    new = api_client.post(MANAGE, {"name": "Juma Mohamed", "role": "Acting Secretary", "signs_as": "SECRETARY"}).json()

    assert TeamMember.objects.get(role="General Secretary").signs_as == ""
    assert TeamMember.objects.get(pk=new["id"]).signs_as == "SECRETARY"
    assert api_client.get("/api/site/").json()["secretary_name"] == "Juma Mohamed"


def test_hidden_people_are_left_off_the_public_page(api_client):
    treasurer = TeamMember.objects.get(role="Treasurer")
    treasurer.is_visible = False
    treasurer.save()

    roles = [m["role"] for m in api_client.get(PUBLIC).json()]

    assert "Treasurer" not in roles
    api_client.force_authenticate(AdminFactory())
    assert "Treasurer" in [m["role"] for m in api_client.get(MANAGE).json()]


def test_a_role_is_required_and_only_admins_manage(api_client):
    api_client.force_authenticate(TraderFactory().user)
    assert api_client.post(MANAGE, {"role": "Advisor"}).status_code == 403

    api_client.force_authenticate(AdminFactory())
    assert "role" in api_client.post(MANAGE, {"role": "  "}).json()
