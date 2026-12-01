import django_filters
from .models import Property


class PropertyFilter(django_filters.FilterSet):
    listing_type = django_filters.CharFilter(field_name="listing_type", lookup_expr="iexact")
    category = django_filters.CharFilter(field_name="category", lookup_expr="iexact")
    property_type = django_filters.CharFilter(field_name="property_type", lookup_expr="iexact")
    city = django_filters.CharFilter(field_name="city", lookup_expr="icontains")
    sector_locality = django_filters.CharFilter(field_name="sector_locality", lookup_expr="icontains")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    bedrooms = django_filters.NumberFilter(field_name="bedrooms", lookup_expr="gte")
    exact_bedrooms = django_filters.NumberFilter(field_name="bedrooms", lookup_expr="exact")
    furnishing_status = django_filters.CharFilter(field_name="furnishing_status", lookup_expr="iexact")
    status = django_filters.CharFilter(field_name="status", lookup_expr="iexact")
    is_featured = django_filters.BooleanFilter(field_name="is_featured")
    is_published = django_filters.BooleanFilter(field_name="is_published")

    class Meta:
        model = Property
        fields = [
            "listing_type",
            "category",
            "property_type",
            "city",
            "sector_locality",
            "min_price",
            "max_price",
            "bedrooms",
            "exact_bedrooms",
            "furnishing_status",
            "status",
            "is_featured",
            "is_published",
        ]
