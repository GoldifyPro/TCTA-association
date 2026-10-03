from rest_framework import serializers

from .models import User


class AuthUserSerializer(serializers.ModelSerializer):
    """Matches the frontend's `AuthUser` type."""

    name = serializers.CharField(source="display_name", read_only=True)

    class Meta:
        model = User
        fields = ["email", "name", "role"]
        read_only_fields = fields


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_email(self, value: str) -> str:
        return value.strip().lower()


class RefreshTokenSerializer(serializers.Serializer):
    refresh_token = serializers.CharField()
