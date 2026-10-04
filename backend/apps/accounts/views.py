from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from .models import User
from .serializers import AuthUserSerializer, ChangePasswordSerializer, LoginSerializer, RefreshTokenSerializer

INVALID_CREDENTIALS = {"detail": "Invalid email or password"}


class PublicTokenView(APIView):
    """Token endpoints ignore any Authorization header, so an expired access token never blocks them."""

    authentication_classes: list = []
    permission_classes = [AllowAny]


class LoginView(PublicTokenView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            request,
            email=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(INVALID_CREDENTIALS, status=status.HTTP_401_UNAUTHORIZED)
        # Only said after a correct password, so it reveals nothing to someone guessing.
        if reason := user.access_blocked_reason:
            return Response({"detail": reason}, status=status.HTTP_403_FORBIDDEN)

        refresh = RefreshToken.for_user(user)
        update_last_login(None, user)
        return Response(
            {
                "user": AuthUserSerializer(user).data,
                "access_token": str(refresh.access_token),
                "refresh_token": str(refresh),
            }
        )


class RefreshView(PublicTokenView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "token_refresh"

    def post(self, request):
        serializer = RefreshTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token = serializer.validated_data["refresh_token"]

        refresh = TokenRefreshSerializer(data={"refresh": token})
        try:
            refresh.is_valid(raise_exception=True)
        except TokenError:
            return Response({"detail": "Session expired. Please log in again."}, status=status.HTTP_401_UNAUTHORIZED)

        tokens = refresh.validated_data
        user = User.objects.filter(pk=AccessToken(tokens["access"])["user_id"]).first()
        if user is None or (reason := user.access_blocked_reason):
            detail = reason if user else "Session expired. Please log in again."
            return Response({"detail": detail}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({"access_token": tokens["access"], "refresh_token": tokens.get("refresh", token)})


class LogoutView(PublicTokenView):
    """Blacklists the refresh token. Always 204 so the response reveals nothing about the token."""

    def post(self, request):
        serializer = RefreshTokenSerializer(data=request.data)
        if serializer.is_valid():
            try:
                RefreshToken(serializer.validated_data["refresh_token"]).blacklist()
            except TokenError:
                pass
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChangePasswordView(APIView):
    """The signed-in user replaces their password (e.g. the temporary one an admin gave them)."""

    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"  # it checks the current password, so it is rate-limited like login

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"user": request.user})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.must_change_password = False
        request.user.save(update_fields=["password", "must_change_password", "updated_at"])
        return Response({"user": AuthUserSerializer(request.user).data})
