from django.contrib import admin
from .models import Amenity, Favourite, Property, PropertyAmenity, PropertyImage


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


class PropertyAmenityInline(admin.TabularInline):
    model = PropertyAmenity
    extra = 1


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "listing_type",
        "property_type",
        "price",
        "city",
        "sector_locality",
        "status",
        "is_featured",
        "is_published",
    )
    list_filter = ("listing_type", "category", "property_type", "status", "city", "is_featured", "is_published")
    search_fields = ("title", "city", "sector_locality", "address")
    inlines = [PropertyImageInline, PropertyAmenityInline]


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    list_display = ("name", "icon")


@admin.register(Favourite)
class FavouriteAdmin(admin.ModelAdmin):
    list_display = ("user", "property", "created_at")
