from django import forms
from django.contrib import admin
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.urls import reverse
from django.utils.html import format_html

from apps.accounts.models import User

from .models import MemberEvent, Trader
from .status_emails import announce_status_change

PROFILE_FIELDS = [
    "business_name",
    "brela_number",
    "tin_number",
    "contact_person",
    "business_phone",
    "business_address",
    "location",
    "region",
    "country",
    "status",
]


def _clean_unique_email(email: str, exclude_user: User | None = None) -> str:
    email = email.strip().lower()
    clash = User.objects.filter(email__iexact=email)
    if exclude_user is not None:
        clash = clash.exclude(pk=exclude_user.pk)
    if clash.exists():
        raise ValidationError("An account with this email already exists.")
    return email


class MemberCreationForm(forms.ModelForm):
    """Creates the member's login account and business profile together."""

    email = forms.EmailField(
        help_text="The contact email from the member's registration. It becomes their login.",
    )
    password1 = forms.CharField(
        label="Temporary password",
        strip=False,
        widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}),
        help_text="Give this to the member securely; they log in with their email and this password.",
    )
    password2 = forms.CharField(
        label="Confirm temporary password",
        strip=False,
        widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}),
    )

    class Meta:
        model = Trader
        fields = PROFILE_FIELDS

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["status"].initial = "ACTIVE"

    def clean_email(self) -> str:
        return _clean_unique_email(self.cleaned_data["email"])

    def clean(self):
        cleaned = super().clean()
        password1, password2 = cleaned.get("password1"), cleaned.get("password2")
        if password1 and password2 and password1 != password2:
            self.add_error("password2", "The two passwords don't match.")
        elif password1:
            try:
                validate_password(password1, user=User(email=cleaned.get("email", "")))
            except ValidationError as error:
                self.add_error("password1", error)
        return cleaned


class MemberChangeForm(forms.ModelForm):
    email = forms.EmailField(help_text="Changing this changes the member's login email.")

    class Meta:
        model = Trader
        fields = [*PROFILE_FIELDS, "valid_until"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["email"].initial = self.instance.user.email

    def clean_email(self) -> str:
        return _clean_unique_email(self.cleaned_data["email"], exclude_user=self.instance.user)


@admin.register(Trader)
class MemberAdmin(admin.ModelAdmin):
    list_display = ["member_id", "business_name", "login_email", "location", "status", "join_date"]
    list_filter = ["status", "region"]
    search_fields = ["member_id", "business_name", "contact_person", "user__email"]
    list_select_related = ["user"]
    readonly_fields = ["member_id", "join_date", "approval_date", "login_account", "created_at", "updated_at"]

    add_fieldsets = (
        ("Login", {"fields": ("email", "password1", "password2")}),
        (
            "Business",
            {
                "fields": (
                    "business_name",
                    "brela_number",
                    "tin_number",
                    "contact_person",
                    "business_phone",
                    "business_address",
                )
            },
        ),
        ("Location", {"fields": ("location", "region", "country")}),
        ("Membership", {"fields": ("status",)}),
    )
    change_fieldsets = (
        ("Login", {"fields": ("email", "login_account")}),
        (
            "Business",
            {
                "fields": (
                    "member_id",
                    "business_name",
                    "brela_number",
                    "tin_number",
                    "contact_person",
                    "business_phone",
                    "business_address",
                )
            },
        ),
        ("Location", {"fields": ("location", "region", "country")}),
        ("Membership", {"fields": ("status", "valid_until", "join_date", "approval_date")}),
        ("Record", {"fields": ("created_at", "updated_at")}),
    )

    def get_form(self, request, obj=None, change=False, **kwargs):
        kwargs["form"] = MemberChangeForm if obj else MemberCreationForm
        kwargs["fields"] = None
        return super().get_form(request, obj, change, **kwargs)

    def get_fieldsets(self, request, obj=None):
        return self.change_fieldsets if obj else self.add_fieldsets

    def get_readonly_fields(self, request, obj=None):
        return self.readonly_fields if obj else []

    def save_model(self, request, obj, form, change):
        # The admin already wraps this in a transaction, so the account and profile are created together or not at all.
        email = form.cleaned_data["email"]
        if change:
            if obj.user.email != email:
                obj.user.email = email
                obj.user.save(update_fields=["email"])
        else:
            obj.user = User.objects.create_user(
                email, form.cleaned_data["password1"], role=User.Role.MEMBER, must_change_password=True
            )
        old_status = Trader.objects.get(pk=obj.pk).status if change else None
        super().save_model(request, obj, form, change)
        # Status changes made here (e.g. IT reversing a mistaken block) still go into the member's history.
        if change and obj.status != old_status:
            obj.events.create(
                author=request.user,
                field=MemberEvent.Field.STATUS,
                old_value=old_status,
                new_value=obj.status,
                note="Changed in Django admin.",
            )
            announce_status_change(obj, old_status, obj.status, "", request.user.display_name)

    @admin.display(description="Email", ordering="user__email")
    def login_email(self, obj: Trader) -> str:
        return obj.user.email

    @admin.display(description="Login account")
    def login_account(self, obj: Trader) -> str:
        url = reverse("admin:accounts_user_change", args=[obj.user_id])
        return format_html('<a href="{}">Open account (reset password, deactivate)</a>', url)
