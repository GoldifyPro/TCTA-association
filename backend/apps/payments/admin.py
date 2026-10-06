from django.contrib import admin

from .models import Payment, PaymentSettings, Receipt, RenewalReminder


@admin.register(PaymentSettings)
class PaymentSettingsAdmin(admin.ModelAdmin):
    list_display = ["__str__", "registration_fee", "annual_fee", "updated_at"]

    def has_add_permission(self, request) -> bool:
        # A single row, created on first use and edited from the dashboard's Settings.
        return not PaymentSettings.objects.exists()


@admin.register(Receipt)
class ReceiptAdmin(admin.ModelAdmin):
    list_display = ["reference", "method", "amount", "paid_on", "application", "trader", "status", "submitted_at"]
    list_filter = ["status", "method"]
    search_fields = ["reference", "application__application_id", "application__company_name", "trader__member_id"]
    readonly_fields = [f.name for f in Receipt._meta.fields]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["reference", "trader", "type", "amount", "season", "paid_on", "valid_until"]
    list_filter = ["type", "season"]
    search_fields = ["reference", "trader__member_id", "trader__business_name"]
    readonly_fields = [f.name for f in Payment._meta.fields]


@admin.register(RenewalReminder)
class RenewalReminderAdmin(admin.ModelAdmin):
    list_display = ["trader", "kind", "valid_until", "sent_at"]
    list_filter = ["kind"]
    search_fields = ["trader__member_id", "trader__business_name"]
    readonly_fields = [f.name for f in RenewalReminder._meta.fields]
