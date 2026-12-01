from rest_framework import serializers
from accounts.models import User
from .models import Amenity, Favourite, Property, PropertyAmenity, PropertyImage


class AmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Amenity
        fields = ("id", "name", "icon")


class PropertyImageSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = ("id", "url", "image_url", "is_primary", "display_order")

    def get_url(self, obj):
        if obj.image_url:
            return obj.image_url
        if obj.image:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return ""


class AgentSummarySerializer(serializers.ModelSerializer):
    designation = serializers.SerializerMethodField()
    agent_phone = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "name", "email", "phone", "avatar_url", "designation", "agent_phone")

    def get_designation(self, obj):
        profile = getattr(obj, "agent_profile", None)
        return profile.designation if profile else "Property Advisor"

    def get_agent_phone(self, obj):
        profile = getattr(obj, "agent_profile", None)
        return (profile.phone if profile and profile.phone else obj.phone) or ""


class PropertyListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    images = PropertyImageSerializer(many=True, read_only=True)
    amenities = serializers.SerializerMethodField()
    is_favourited = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = (
            "id",
            "title",
            "slug",
            "listing_type",
            "category",
            "property_type",
            "price",
            "city",
            "sector_locality",
            "address",
            "bedrooms",
            "bathrooms",
            "area",
            "area_unit",
            "furnishing_status",
            "status",
            "is_featured",
            "is_published",
            "rating",
            "primary_image",
            "images",
            "amenities",
            "is_favourited",
            "assigned_agent",
            "created_at",
        )

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if not img:
            return ""
        return PropertyImageSerializer(img, context=self.context).data.get("url", "")

    def get_amenities(self, obj):
        amenities = [pa.amenity for pa in obj.property_amenities.select_related("amenity").all()]
        return AmenitySerializer(amenities, many=True).data

    def get_is_favourited(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        fav_ids = self.context.get("favourite_property_ids")
        if fav_ids is not None:
            return obj.id in fav_ids
        return Favourite.objects.filter(user=request.user, property=obj).exists()


class PropertyDetailSerializer(PropertyListSerializer):
    assigned_agent_details = AgentSummarySerializer(source="assigned_agent", read_only=True)

    class Meta(PropertyListSerializer.Meta):
        fields = PropertyListSerializer.Meta.fields + (
            "description",
            "latitude",
            "longitude",
            "assigned_agent_details",
            "updated_at",
        )


class PropertyWriteSerializer(serializers.ModelSerializer):
    amenity_ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, write_only=True
    )
    image_urls = serializers.ListField(
        child=serializers.URLField(), required=False, write_only=True
    )

    class Meta:
        model = Property
        fields = (
            "id",
            "title",
            "description",
            "listing_type",
            "category",
            "property_type",
            "price",
            "city",
            "sector_locality",
            "address",
            "latitude",
            "longitude",
            "bedrooms",
            "bathrooms",
            "area",
            "area_unit",
            "furnishing_status",
            "status",
            "is_featured",
            "is_published",
            "rating",
            "assigned_agent",
            "amenity_ids",
            "image_urls",
        )

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value

    def validate_area(self, value):
        if value <= 0:
            raise serializers.ValidationError("Area must be greater than zero.")
        return value

    def validate_assigned_agent(self, value):
        if value and value.role != User.Role.AGENT:
            raise serializers.ValidationError("Assigned user must have the AGENT role.")
        return value

    def _sync_amenities(self, prop, amenity_ids):
        if amenity_ids is None:
            return
        PropertyAmenity.objects.filter(property=prop).delete()
        valid_amenities = Amenity.objects.filter(id__in=amenity_ids)
        PropertyAmenity.objects.bulk_create(
            [PropertyAmenity(property=prop, amenity=a) for a in valid_amenities]
        )

    def _add_image_urls(self, prop, image_urls):
        if not image_urls:
            return
        has_primary = prop.images.filter(is_primary=True).exists()
        start_order = prop.images.count()
        for idx, url in enumerate(image_urls):
            PropertyImage.objects.create(
                property=prop,
                image_url=url,
                is_primary=(not has_primary and idx == 0),
                display_order=start_order + idx,
            )

    def create(self, validated_data):
        amenity_ids = validated_data.pop("amenity_ids", None)
        image_urls = validated_data.pop("image_urls", None)
        prop = Property.objects.create(**validated_data)
        self._sync_amenities(prop, amenity_ids)
        self._add_image_urls(prop, image_urls)
        return prop

    def update(self, instance, validated_data):
        amenity_ids = validated_data.pop("amenity_ids", None)
        image_urls = validated_data.pop("image_urls", None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()
        self._sync_amenities(instance, amenity_ids)
        if image_urls is not None:
            self._add_image_urls(instance, image_urls)
        return instance


class FavouriteSerializer(serializers.ModelSerializer):
    property_details = PropertyListSerializer(source="property", read_only=True)

    class Meta:
        model = Favourite
        fields = ("id", "property", "property_details", "created_at")
