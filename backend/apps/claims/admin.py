from django.contrib import admin

from .models import Claim, ClaimEvent


class ClaimEventInline(admin.TabularInline):
    """The claim's history, read-only. Staff add to it from the dashboard's claim modal."""

    model = ClaimEvent
    fields = ["created_at", "author", "status_from", "status_to", "message", "note", "files"]
    readonly_fields = fields
    extra = 0
    can_delete = False

    @admin.display(description="Files")
    def files(self, event: ClaimEvent) -> str:
        # Names only: the files themselves open from the dashboard's claim modal.
        return ", ".join(attachment.name for attachment in event.attachments.all()) or "-"

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("author").prefetch_related("attachments")

    def has_add_permission(self, request, obj=None) -> bool:
        return False

    def has_change_permission(self, request, obj=None) -> bool:
        return False


@admin.register(Claim)
class ClaimAdmin(admin.ModelAdmin):
    list_display = ["claim_id", "member", "type", "status", "submitted_at"]
    list_filter = ["status", "type"]
    list_editable = ["status"]
    search_fields = ["claim_id", "trader__business_name", "trader__member_id", "description"]
    list_select_related = ["trader"]
    ordering = ["-created_at"]
    inlines = [ClaimEventInline]
    # What the member wrote stays as they wrote it; staff handle the claim from the dashboard.
    readonly_fields = [
        "claim_id",
        "trader",
        "type",
        "description",
        "details",
        "submitted_at",
        "created_at",
        "updated_at",
    ]
    fieldsets = (
        ("Claim", {"fields": ("claim_id", "trader", "type", "submitted_at", "description", "details")}),
        ("Handling", {"fields": ("status",)}),
        ("Record", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Member", ordering="trader__business_name")
    def member(self, obj: Claim) -> str:
        return obj.trader.business_name

    def has_add_permission(self, request) -> bool:
        # Members lodge claims from their dashboard.
        return False

    def save_model(self, request, obj, form, change):
        # A status changed here still goes into the history, under the admin who changed it.
        new_status = obj.status
        obj.status = form.initial.get("status", new_status)
        obj.record(request.user, status=new_status)
