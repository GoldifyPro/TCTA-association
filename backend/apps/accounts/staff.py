"""TCTA staff accounts (role ADMIN), managed from Admin › User Management.

Every staff account has full access for now; `staff_role` (Admin / Manager / Editor) is recorded so
access levels can be switched on once TCTA has decided them.
"""

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken

from apps import emails
from apps.traders.passwords import generate_temporary_password

from .models import User
from .permissions import IsAdminRole


def sign_out_everywhere(user: User) -> None:
    for token in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=token)


class StaffSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="display_name", read_only=True)
    staff_role = serializers.ChoiceField(choices=User.StaffRole.choices, default=User.StaffRole.ADMIN)
    status = serializers.SerializerMethodField()
    is_you = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "name",
            "email",
            "staff_role",
            "status",
            "is_active",
            "last_login",
            "is_you",
        ]
        read_only_fields = ["last_login"]
        extra_kwargs = {"first_name": {"required": True}, "is_active": {"required": False}}

    def get_status(self, user: User) -> str:
        return "ACTIVE" if user.is_active else "REVOKED"

    def get_is_you(self, user: User) -> bool:
        request = self.context.get("request")
        return bool(request and request.user.pk == user.pk)

    def to_representation(self, user):
        data = super().to_representation(user)
        # Admins made with createsuperuser have no label yet.
        data["staff_role"] = data["staff_role"] or User.StaffRole.ADMIN
        return data

    def validate_first_name(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Enter the person's name.")
        return value.strip()

    def validate_email(self, value: str) -> str:
        value = User.objects.normalize_email(value).lower()
        clash = User.objects.filter(email__iexact=value)
        if self.instance:
            clash = clash.exclude(pk=self.instance.pk)
        if clash.exists():
            raise serializers.ValidationError("Another account already uses this email.")
        return value

    def validate_is_active(self, value: bool) -> bool:
        request = self.context.get("request")
        if not value and self.instance and request and request.user.pk == self.instance.pk:
            raise serializers.ValidationError("You cannot revoke your own access.")
        return value


def staff_accounts():
    # display_name looks for a trader profile; join it so the list doesn't query once per person.
    return (
        User.objects.filter(role=User.Role.ADMIN)
        .select_related("trader_profile")
        .order_by("-is_active", "first_name", "email")
    )


class StaffListView(generics.ListAPIView):
    """GET (admins): TCTA staff accounts. POST: add one; its temporary password is returned once."""

    permission_classes = [IsAdminRole]
    serializer_class = StaffSerializer
    pagination_class = None

    def get_queryset(self):
        return staff_accounts()

    @transaction.atomic
    def post(self, request):
        form = StaffSerializer(data=request.data, context={"request": request})
        form.is_valid(raise_exception=True)
        password = generate_temporary_password()
        user = User.objects.create_user(
            email=form.validated_data["email"],
            password=password,
            role=User.Role.ADMIN,
            first_name=form.validated_data["first_name"],
            last_name=form.validated_data.get("last_name", ""),
            staff_role=form.validated_data["staff_role"],
            must_change_password=True,
        )
        staff = StaffSerializer(user, context={"request": request}).data
        emails.send(
            "welcome_staff",
            user.email,
            {
                "name": user.get_full_name() or user.email,
                "email": user.email,
                "link": emails.password_link(user, welcome=True),
                "days": emails.link_days(),
                "portal": emails.site_link("/admin"),
            },
        )
        return Response({"staff": staff, "temporary_password": password}, status=201)


class StaffDetailView(generics.RetrieveUpdateAPIView):
    """GET/PATCH (admins): edit a staff account, or revoke / restore its access (signs it out)."""

    permission_classes = [IsAdminRole]
    serializer_class = StaffSerializer
    http_method_names = ["get", "patch", "options"]

    def get_queryset(self):
        return staff_accounts()

    def perform_update(self, serializer):
        was_active = serializer.instance.is_active
        user = serializer.save()
        if was_active and not user.is_active:
            sign_out_everywhere(user)


class StaffResetPasswordView(APIView):
    """POST (admins): a new temporary password for a staff account, shown once; it is signed out."""

    permission_classes = [IsAdminRole]

    @transaction.atomic
    def post(self, request, pk: int):
        user = get_object_or_404(staff_accounts(), pk=pk)
        password = generate_temporary_password()
        user.set_password(password)
        user.must_change_password = True
        user.save(update_fields=["password", "must_change_password", "updated_at"])
        sign_out_everywhere(user)
        return Response({"temporary_password": password})
