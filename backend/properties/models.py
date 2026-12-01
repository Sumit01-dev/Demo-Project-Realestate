from django.conf import settings
from django.db import models
from django.utils.text import slugify
from common.models import TimeStampedModel


class Amenity(models.Model):
    name = models.CharField(max_length=80, unique=True)
    icon = models.CharField(max_length=40, default="check")

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Amenities"

    def __str__(self):
        return self.name


class Property(TimeStampedModel):
    class ListingType(models.TextChoices):
        BUY = "BUY", "Buy"
        RENT = "RENT", "Rent"

    class Category(models.TextChoices):
        RESIDENTIAL = "RESIDENTIAL", "Residential"
        COMMERCIAL = "COMMERCIAL", "Commercial"

    class PropertyType(models.TextChoices):
        APARTMENT = "APARTMENT", "Apartment"
        VILLA = "VILLA", "Villa"
        PLOT = "PLOT", "Plot"
        OFFICE = "OFFICE", "Office"
        BUILDER_FLOOR = "BUILDER_FLOOR", "Builder Floor"
        SHOP = "SHOP", "Shop"

    class AreaUnit(models.TextChoices):
        SQ_FT = "SQ_FT", "sq.ft"
        SQ_YD = "SQ_YD", "sq.yd"
        ACRES = "ACRES", "acres"

    class FurnishingStatus(models.TextChoices):
        UNFURNISHED = "UNFURNISHED", "Unfurnished"
        SEMI_FURNISHED = "SEMI_FURNISHED", "Semi-Furnished"
        FURNISHED = "FURNISHED", "Furnished"

    class Status(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available"
        SOLD = "SOLD", "Sold"
        RENTED = "RENTED", "Rented"

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=230, unique=True, blank=True)
    description = models.TextField()
    listing_type = models.CharField(
        max_length=10, choices=ListingType.choices, default=ListingType.BUY, db_index=True
    )
    category = models.CharField(
        max_length=20, choices=Category.choices, default=Category.RESIDENTIAL, db_index=True
    )
    property_type = models.CharField(
        max_length=20, choices=PropertyType.choices, default=PropertyType.APARTMENT, db_index=True
    )
    price = models.DecimalField(max_digits=14, decimal_places=2, db_index=True)
    city = models.CharField(max_length=80, default="Faridabad", db_index=True)
    sector_locality = models.CharField(max_length=120, db_index=True)
    address = models.CharField(max_length=255)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    bedrooms = models.PositiveIntegerField(default=0)
    bathrooms = models.PositiveIntegerField(default=0)
    area = models.DecimalField(max_digits=10, decimal_places=2)
    area_unit = models.CharField(
        max_length=12, choices=AreaUnit.choices, default=AreaUnit.SQ_FT
    )
    furnishing_status = models.CharField(
        max_length=20,
        choices=FurnishingStatus.choices,
        default=FurnishingStatus.SEMI_FURNISHED,
    )
    status = models.CharField(
        max_length=15, choices=Status.choices, default=Status.AVAILABLE, db_index=True
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    is_published = models.BooleanField(default=True, db_index=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.8)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_properties",
    )
    assigned_agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_properties",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Properties"
        indexes = [
            models.Index(fields=["listing_type", "is_published"]),
            models.Index(fields=["city", "sector_locality"]),
            models.Index(fields=["is_featured", "is_published"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:190] or "property"
            candidate = base
            counter = 1
            while Property.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base}-{counter}"
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    @property
    def primary_image_url(self):
        img = self.images.filter(is_primary=True).first() or self.images.first()
        if not img:
            return ""
        return img.get_resolved_url()

    def __str__(self):
        return f"{self.title} ({self.sector_locality}, {self.city})"


class PropertyImage(models.Model):
    property = models.ForeignKey(
        Property, on_delete=models.CASCADE, related_name="images"
    )
    image = models.ImageField(upload_to="properties/", null=True, blank=True)
    image_url = models.URLField(blank=True, default="")
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-is_primary", "display_order", "id"]

    def get_resolved_url(self):
        if self.image_url:
            return self.image_url
        if self.image:
            return self.image.url
        return ""

    def __str__(self):
        return f"Image for {self.property.title}"


class PropertyAmenity(models.Model):
    property = models.ForeignKey(
        Property, on_delete=models.CASCADE, related_name="property_amenities"
    )
    amenity = models.ForeignKey(
        Amenity, on_delete=models.CASCADE, related_name="amenity_properties"
    )

    class Meta:
        unique_together = ("property", "amenity")
        verbose_name_plural = "Property Amenities"

    def __str__(self):
        return f"{self.property.title} - {self.amenity.name}"


class Favourite(TimeStampedModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favourites",
    )
    property = models.ForeignKey(
        Property, on_delete=models.CASCADE, related_name="favourited_by"
    )

    class Meta:
        unique_together = ("user", "property")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.email} -> {self.property.title}"
