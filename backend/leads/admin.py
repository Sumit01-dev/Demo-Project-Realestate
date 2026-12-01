from django.contrib import admin
from .models import FollowUp, Lead


class FollowUpInline(admin.TabularInline):
    model = FollowUp
    extra = 0


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer_name",
        "customer_phone",
        "property",
        "assigned_agent",
        "priority",
        "status",
        "next_follow_up_date",
        "created_at",
    )
    list_filter = ("status", "priority", "lead_source", "assigned_agent")
    search_fields = ("customer_name", "customer_email", "customer_phone")
    inlines = [FollowUpInline]


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ("lead", "agent", "follow_up_date", "status", "created_at")
    list_filter = ("status", "follow_up_date")
