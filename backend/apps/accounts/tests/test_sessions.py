"""Staff sessions end after STAFF_SESSION_HOURS without use; members' after JWT_REFRESH_DAYS."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.tokens import SessionRefreshToken

from .factories import DEFAULT_PASSWORD, AdminFactory, TraderFactory

pytestmark = pytest.mark.django_db


def login(api_client, user):
    body = {"email": user.email, "password": DEFAULT_PASSWORD}
    return api_client.post("/api/auth/login/", body, format="json").json()


def hours_left(refresh: str) -> float:
    return (RefreshToken(refresh)["exp"] - timezone.now().timestamp()) / 3600


def test_staff_sessions_last_two_hours_and_members_seven_days(api_client):
    assert 1.9 < hours_left(login(api_client, AdminFactory())["refresh_token"]) <= 2
    assert 7 * 24 - 0.1 < hours_left(login(api_client, TraderFactory().user)["refresh_token"]) <= 7 * 24


def test_each_use_starts_the_staff_session_again(api_client):
    first = login(api_client, AdminFactory())["refresh_token"]
    renewed = api_client.post("/api/auth/refresh/", {"refresh_token": first}, format="json").json()
    assert renewed["refresh_token"] != first
    assert RefreshToken(renewed["refresh_token"])["staff"] is True
    assert 1.9 < hours_left(renewed["refresh_token"]) <= 2


def test_an_unused_staff_session_has_ended(api_client):
    token = SessionRefreshToken.for_user(AdminFactory())
    token.set_exp(from_time=timezone.now() - timedelta(hours=3))
    response = api_client.post("/api/auth/refresh/", {"refresh_token": str(token)}, format="json")
    assert response.status_code == 401


def test_the_staff_session_length_is_a_setting(api_client, settings):
    settings.STAFF_SESSION_HOURS = 8
    assert 7.9 < hours_left(login(api_client, AdminFactory())["refresh_token"]) <= 8
