"""Staff sessions end after STAFF_SESSION_HOURS without use; members' after JWT_REFRESH_DAYS."""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.tokens import SessionRefreshToken

from .factories import DEFAULT_PASSWORD, AdminFactory, TraderFactory

pytestmark = pytest.mark.django_db


def login(api_client, user):
    """The refresh token the login put in its cookie."""
    body = {"email": user.email, "password": DEFAULT_PASSWORD}
    return api_client.post("/api/auth/login/", body, format="json").cookies["tcta_refresh"].value


def hours_left(refresh: str) -> float:
    return (RefreshToken(refresh)["exp"] - timezone.now().timestamp()) / 3600


def test_staff_sessions_last_two_hours_and_members_seven_days(api_client):
    assert 1.9 < hours_left(login(api_client, AdminFactory())) <= 2
    assert 7 * 24 - 0.1 < hours_left(login(api_client, TraderFactory().user)) <= 7 * 24


def test_each_use_starts_the_staff_session_again(api_client):
    first = login(api_client, AdminFactory())
    renewed = api_client.post("/api/auth/refresh/", HTTP_X_TCTA_CLIENT="web").cookies["tcta_refresh"].value
    assert renewed != first
    assert RefreshToken(renewed)["staff"] is True
    assert 1.9 < hours_left(renewed) <= 2


def test_an_unused_staff_session_has_ended(api_client):
    token = SessionRefreshToken.for_user(AdminFactory())
    token.set_exp(from_time=timezone.now() - timedelta(hours=3))
    api_client.cookies["tcta_refresh"] = str(token)
    response = api_client.post("/api/auth/refresh/", HTTP_X_TCTA_CLIENT="web")
    assert response.status_code == 401


def test_the_staff_session_length_is_a_setting(api_client, settings):
    settings.STAFF_SESSION_HOURS = 8
    assert 7.9 < hours_left(login(api_client, AdminFactory())) <= 8
