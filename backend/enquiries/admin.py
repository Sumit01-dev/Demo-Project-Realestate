from django.contrib import admin
from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "property", "source", "status", "created_at")
    list_filter = ("status", "source", "created_at")
    search_fields = ("name", "email", "phone", "property__title")
