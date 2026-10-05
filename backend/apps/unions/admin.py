from django.contrib import admin

from .models import Union


@admin.register(Union)
class UnionAdmin(admin.ModelAdmin):
    list_display = ["name", "full_name", "region", "location", "member_count", "website", "is_active"]
    list_filter = ["is_active", "region"]
    search_fields = ["name", "full_name", "location"]
