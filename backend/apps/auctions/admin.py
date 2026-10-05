from django.contrib import admin

from .models import Auction


@admin.register(Auction)
class AuctionAdmin(admin.ModelAdmin):
    list_display = ["__str__", "union", "date", "venue", "status", "sold_tonnes", "average_price"]
    list_filter = ["status", "union"]
    search_fields = ["reference", "venue", "union__name"]
    date_hierarchy = "date"
    readonly_fields = ["created_by", "created_at", "updated_at"]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
