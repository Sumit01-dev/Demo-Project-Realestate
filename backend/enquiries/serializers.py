from datetime import timedelta
from django.utils import timezone
from rest_framework import serializers
from properties.models import Property
from .models import Enquiry


class EnquiryCreateSerializer(serializers.ModelSerializer):
    property = serializers.PrimaryKeyRelatedField(
        queryset=Property.objects.filter(is_published=True),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Enquiry
        fields = ("id", "property", "name", "email", "phone", "message", "source")

    def validate_phone(self, value):
        cleaned = value.strip()
        if len(cleaned) < 7:
            raise serializers.ValidationError("Please enter a valid phone number.")
        return cleaned

    def validate_message(self, value):
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Message must be at least 5 characters.")
        return cleaned

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        prop = attrs.get("property")
        attrs["email"] = email
        recent_cutoff = timezone.now() - timedelta(minutes=5)
        duplicate_qs = Enquiry.objects.filter(
            email=email, property=prop, created_at__gte=recent_cutoff
        )
        if duplicate_qs.exists():
            raise serializers.ValidationError(
                "You have already submitted an enquiry for this property recently. Our advisor will contact you shortly."
            )
        return attrs


class EnquiryListSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source="property.title", read_only=True, default="General Contact")
    property_city = serializers.CharField(source="property.city", read_only=True, default="")
    property_sector = serializers.CharField(source="property.sector_locality", read_only=True, default="")
    property_price = serializers.DecimalField(
        source="property.price", max_digits=14, decimal_places=2, read_only=True, default=None
    )
    lead_id = serializers.IntegerField(source="lead.id", read_only=True, default=None)
    lead_status = serializers.CharField(source="lead.status", read_only=True, default="NEW")

    class Meta:
        model = Enquiry
        fields = (
            "id",
            "property",
            "property_title",
            "property_city",
            "property_sector",
            "property_price",
            "customer",
            "name",
            "email",
            "phone",
            "message",
            "source",
            "status",
            "lead_id",
            "lead_status",
            "created_at",
        )
