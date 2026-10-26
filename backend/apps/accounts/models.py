from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("Users must have an email address")
        user = self.model(email=self.normalize_email(email).lower(), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Role.ADMIN)
        if not extra_fields["is_staff"] or not extra_fields["is_superuser"]:
            raise ValueError("Superusers must have is_staff=True and is_superuser=True")
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    """Account that signs in with email. `role` decides which dashboard the user gets."""

    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrator"
        MEMBER = "MEMBER", "Member/Trader"

    username = None
    email = models.EmailField("email address", unique=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.MEMBER)

    class StaffRole(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        MANAGER = "MANAGER", "Manager"
        EDITOR = "EDITOR", "Editor"

    # For TCTA staff (role ADMIN). Only a label for now: every staff account has full access until
    # TCTA decides what managers and editors may do.
    staff_role = models.CharField(max_length=20, choices=StaffRole.choices, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    is_email_verified = models.BooleanField(default=False)
    must_change_password = models.BooleanField(
        default=False, help_text="Signed in with a temporary password; asked to choose their own."
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    # createsuperuser asks for them: the name is what "checked by", "confirmed by" and the history show.
    REQUIRED_FIELDS: list[str] = ["first_name", "last_name"]

    objects = UserManager()

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.email} ({self.get_role_display()})"

    @property
    def display_name(self) -> str:
        """Business name for members with a trader profile, otherwise the person's name or email."""
        trader = getattr(self, "trader_profile", None)
        if trader is not None:
            return trader.business_name
        return self.get_full_name() or self.email

    @property
    def access_blocked_reason(self) -> str | None:
        """Why this member may not use the system right now (pending, suspended, inactive or blocked), if so."""
        trader = getattr(self, "trader_profile", None)
        if self.role != self.Role.MEMBER or trader is None:
            return None
        return trader.ACCESS_REFUSED.get(trader.status)
