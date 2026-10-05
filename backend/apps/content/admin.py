from django.contrib import admin

from .models import ContactMessage, Event, MarketBulletin, NewsPost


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


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "subject", "received_at", "handled"]
    list_filter = ["handled", "subject"]
    search_fields = ["name", "email", "message"]
    readonly_fields = ["name", "email", "phone", "subject", "message", "received_at", "handled_by", "handled_at"]
