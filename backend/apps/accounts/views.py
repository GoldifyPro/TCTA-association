from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from apps import emails

from .models import User
from .serializers import (
    AuthUserSerializer,
    ChangePasswordSerializer,
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RefreshTokenSerializer,
)
from .tokens import SessionRefreshSerializer, SessionRefreshToken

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

        refresh = SessionRefreshToken.for_user(user)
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

        refresh = SessionRefreshSerializer(data={"refresh": token})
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


RESET_SENT = {"detail": "If an account uses this email, we have sent it a link to choose a new password."}
BAD_LINK = {"detail": "This link is invalid or has expired. Ask for a new one from the login page."}


class PasswordResetRequestView(PublicTokenView):
    """POST {email}: emails a link to choose a new password. The answer is the same whether or not the
    account exists, so it can't be used to find out who has one."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email__iexact=serializer.validated_data["email"].strip(), is_active=True).first()
        if user is not None:
            emails.send(
                "password_reset",
                user.email,
                {
                    "name": user.display_name,
                    "email": user.email,
                    "link": emails.password_link(user),
                    "days": emails.link_days(),
                },
            )
        return Response(RESET_SENT)


class PasswordResetConfirmView(PublicTokenView):
    """POST {uid, token, new_password}: sets the password from an emailed link and signs out other sessions."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(data["uid"])), is_active=True)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response(BAD_LINK, status=status.HTTP_400_BAD_REQUEST)
        if not default_token_generator.check_token(user, data["token"]):
            return Response(BAD_LINK, status=status.HTTP_400_BAD_REQUEST)
        try:
            validate_password(data["new_password"], user=user)
        except DjangoValidationError as error:
            return Response({"new_password": list(error.messages)}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(data["new_password"])
        user.must_change_password = False
        user.save(update_fields=["password", "must_change_password", "updated_at"])
        for token in OutstandingToken.objects.filter(user=user):
            BlacklistedToken.objects.get_or_create(token=token)
        return Response({"detail": "Your password has been set. You can now log in.", "role": user.role})
