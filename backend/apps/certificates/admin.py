from django.contrib import admin

from .models import Certificate


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ["number", "kind", "business_name", "issued_on", "valid_until"]
    list_filter = ["kind"]
    search_fields = ["number", "business_name", "trader__member_id"]
    # Issued by the system; shown here for reference only.
    readonly_fields = ["number", "trader", "kind", "business_name", "issued_on", "valid_until", "created_at"]

    def has_add_permission(self, request) -> bool:
        return False
