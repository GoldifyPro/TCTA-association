from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import AuthUserSerializer, LoginSerializer, RefreshTokenSerializer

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
