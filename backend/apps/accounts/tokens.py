"""Sign-in sessions: staff sessions end sooner than members' when unused (shared office computers)."""

from datetime import timedelta

from django.conf import settings
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class SessionRefreshToken(RefreshToken):
    """A refresh token whose life starts again at each use (rotation). Staff tokens carry `staff` and last
    STAFF_SESSION_HOURS; members' last JWT_REFRESH_DAYS. So a session ends after that long without use."""

    @classmethod
    def for_user(cls, user):
        token = super().for_user(user)
        if user.role == User.Role.ADMIN:
            token["staff"] = True
            token.set_exp()
        return token

    def set_exp(self, claim="exp", from_time=None, lifetime=None):
        if lifetime is None and self.payload.get("staff"):
            lifetime = timedelta(hours=settings.STAFF_SESSION_HOURS)
        super().set_exp(claim, from_time, lifetime)


class SessionRefreshSerializer(TokenRefreshSerializer):
    token_class = SessionRefreshToken
