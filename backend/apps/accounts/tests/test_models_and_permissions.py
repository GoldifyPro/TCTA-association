import pytest
from django.contrib.auth.models import AnonymousUser
from rest_framework.test import APIRequestFactory

from apps.accounts.models import User
from apps.accounts.permissions import IsAdminRole, IsMember

from .factories import AdminFactory, UserFactory

pytestmark = pytest.mark.django_db


class TestUserManager:
    def test_create_user_normalizes_email_and_defaults_to_member(self):
        user = User.objects.create_user("Asha@Example.COM", "pw-123456")
        assert user.email == "asha@example.com"
        assert user.role == User.Role.MEMBER
        assert not user.is_staff
        assert user.check_password("pw-123456")

    def test_create_user_requires_email(self):
        with pytest.raises(ValueError):
            User.objects.create_user("", "pw")

    def test_create_superuser_is_an_admin(self):
        admin = User.objects.create_superuser("root@tcta.or.tz", "pw-123456")
        assert admin.role == User.Role.ADMIN
        assert admin.is_staff and admin.is_superuser

    def test_display_name_falls_back_to_email(self):
        assert UserFactory(email="plain@example.com").display_name == "plain@example.com"


class TestRolePermissions:
    @pytest.fixture
    def request_as(self):
        factory = APIRequestFactory()

        def make(user):
            request = factory.get("/")
            request.user = user
            return request

        return make

    def test_is_member(self, request_as):
        assert IsMember().has_permission(request_as(UserFactory()), None)
        assert not IsMember().has_permission(request_as(AdminFactory()), None)
        assert not IsMember().has_permission(request_as(AnonymousUser()), None)

    def test_is_admin_role(self, request_as):
        assert IsAdminRole().has_permission(request_as(AdminFactory()), None)
        assert not IsAdminRole().has_permission(request_as(UserFactory()), None)
        assert not IsAdminRole().has_permission(request_as(AnonymousUser()), None)
