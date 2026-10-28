from django.contrib import admin

from .models import (
    CatalogueProduct,
    ContactMessage,
    ContactReply,
    Event,
    MarketBulletin,
    NewsPost,
    ReplyTemplate,
    SiteSettings,
)


@admin.register(NewsPost)
class NewsPostAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "status", "published_on"]
    list_filter = ["status", "category"]
    search_fields = ["title", "summary"]
    date_hierarchy = "published_on"
    readonly_fields = ["created_by", "created_at", "updated_at"]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "type", "start_date", "location", "status"]
    list_filter = ["status", "type"]
    search_fields = ["title", "location"]
    date_hierarchy = "start_date"
    readonly_fields = ["created_by", "created_at", "updated_at"]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(MarketBulletin)
class MarketBulletinAdmin(admin.ModelAdmin):
    list_display = ["__str__", "period", "status", "published_on"]
    list_filter = ["status"]
    search_fields = ["title", "issue_number", "period"]
    readonly_fields = ["created_by", "created_at", "updated_at"]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


class ContactReplyInline(admin.TabularInline):
    model = ContactReply
    extra = 0
    can_delete = False
    readonly_fields = ["body", "sent_by", "sent_at"]

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    """Messages deleted in the dashboard stay here (filter "deleted") until removed for good."""

    list_display = ["name", "email", "subject", "received_at", "handled", "deleted_at"]
    list_filter = ["handled", "subject", ("deleted_at", admin.EmptyFieldListFilter)]
    search_fields = ["name", "email", "message"]
    readonly_fields = [
        "name",
        "email",
        "phone",
        "subject",
        "message",
        "received_at",
        "handled_by",
        "handled_at",
        "deleted_by",
        "deleted_at",
    ]
    inlines = [ContactReplyInline]


@admin.register(ReplyTemplate)
class ReplyTemplateAdmin(admin.ModelAdmin):
    list_display = ["title", "updated_by", "updated_at"]
    search_fields = ["title", "body"]
    readonly_fields = ["updated_by", "updated_at"]


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ["__str__", "organization_name", "contact_email", "phone", "updated_at"]
    readonly_fields = ["updated_by", "updated_at"]

    def has_add_permission(self, request) -> bool:
        # A single row, created on first use and edited from the dashboard's Settings.
        return not SiteSettings.objects.exists()


@admin.register(CatalogueProduct)
class CatalogueProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "grade", "price_per_kg", "available_tonnes", "status", "updated_at"]
    list_filter = ["status", "category"]
    search_fields = ["name", "category", "grade"]
    readonly_fields = ["updated_by", "updated_at"]
