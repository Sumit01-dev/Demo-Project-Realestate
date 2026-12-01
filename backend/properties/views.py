from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.media import upload_to_cloudinary_if_enabled, validate_uploaded_image
from common.models import log_activity
from common.permissions import IsAdminRole
from .filters import PropertyFilter
from .models import Amenity, Favourite, Property, PropertyImage
from .serializers import (
    AmenitySerializer,
    FavouriteSerializer,
    PropertyDetailSerializer,
    PropertyImageSerializer,
    PropertyListSerializer,
    PropertyWriteSerializer,
)


class PropertyViewSet(viewsets.ModelViewSet):
    queryset = (
        Property.objects.all()
        .select_related("assigned_agent", "assigned_agent__agent_profile")
        .prefetch_related("images", "property_amenities__amenity")
    )
    filterset_class = PropertyFilter
    search_fields = ["title", "description", "city", "sector_locality", "address"]
    ordering_fields = ["price", "created_at", "area", "bedrooms"]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ("list", "retrieve", "featured"):
            return [AllowAny()]
        return [IsAdminRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not (user.is_authenticated and user.role == "ADMIN"):
            qs = qs.filter(is_published=True)
        return qs

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        user = self.request.user
        if user.is_authenticated:
            ctx["favourite_property_ids"] = set(
                Favourite.objects.filter(user=user).values_list("property_id", flat=True)
            )
        return ctx

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return PropertyWriteSerializer
        if self.action == "retrieve":
            return PropertyDetailSerializer
        return PropertyListSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prop = serializer.save(created_by=request.user)
        log_activity(
            request.user,
            f"Created property '{prop.title}'",
            "Property",
            prop.id,
        )
        detail = PropertyDetailSerializer(prop, context=self.get_serializer_context())
        return Response(detail.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        prop = serializer.save()
        log_activity(
            request.user,
            f"Updated property '{prop.title}'",
            "Property",
            prop.id,
        )
        detail = PropertyDetailSerializer(prop, context=self.get_serializer_context())
        return Response(detail.data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        title = instance.title
        prop_id = instance.id
        instance.delete()
        log_activity(request.user, f"Deleted property '{title}'", "Property", prop_id)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=["get"], url_path="featured")
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True, status=Property.Status.AVAILABLE)[:8]
        serializer = PropertyListSerializer(
            qs, many=True, context=self.get_serializer_context()
        )
        return Response(serializer.data)

    @action(
        detail=True,
        methods=["post"],
        url_path="images",
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def upload_images(self, request, pk=None):
        prop = self.get_object()
        files = request.FILES.getlist("images") or request.FILES.getlist("image")
        image_url = request.data.get("image_url", "").strip()
        is_primary = str(request.data.get("is_primary", "")).lower() in ("true", "1", "yes")

        if not files and not image_url:
            return Response(
                {"error": True, "message": "Provide at least one image file or image_url."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        created = []
        has_primary = prop.images.filter(is_primary=True).exists()
        order = prop.images.count()

        if files:
            for idx, f in enumerate(files):
                validate_uploaded_image(f)
                cloud_url = upload_to_cloudinary_if_enabled(f)
                mark_primary = (is_primary and idx == 0) or (not has_primary and idx == 0)
                if mark_primary:
                    prop.images.update(is_primary=False)
                    has_primary = True
                img_obj = PropertyImage.objects.create(
                    property=prop,
                    image=None if cloud_url else f,
                    image_url=cloud_url or "",
                    is_primary=mark_primary,
                    display_order=order + idx,
                )
                created.append(img_obj)
        elif image_url:
            mark_primary = is_primary or not has_primary
            if mark_primary:
                prop.images.update(is_primary=False)
            img_obj = PropertyImage.objects.create(
                property=prop,
                image_url=image_url,
                is_primary=mark_primary,
                display_order=order,
            )
            created.append(img_obj)

        log_activity(
            request.user,
            f"Uploaded {len(created)} image(s) to '{prop.title}'",
            "Property",
            prop.id,
        )
        return Response(
            PropertyImageSerializer(
                created, many=True, context=self.get_serializer_context()
            ).data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["delete"],
        url_path=r"images/(?P<image_id>\d+)",
    )
    def delete_image(self, request, pk=None, image_id=None):
        prop = self.get_object()
        img = get_object_or_404(PropertyImage, id=image_id, property=prop)
        was_primary = img.is_primary
        img.delete()
        if was_primary:
            next_img = prop.images.first()
            if next_img:
                next_img.is_primary = True
                next_img.save(update_fields=["is_primary"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class AmenityListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    queryset = Amenity.objects.all()
    serializer_class = AmenitySerializer
    pagination_class = None


class FavouriteListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = FavouriteSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Favourite.objects.none()
        return (
            Favourite.objects.filter(user=self.request.user)
            .select_related("property")
            .prefetch_related("property__images", "property__property_amenities__amenity")
        )


@extend_schema(request=OpenApiTypes.OBJECT, responses=OpenApiTypes.OBJECT)
class FavouriteToggleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        property_id = request.data.get("property_id")
        if not property_id:
            return Response(
                {"error": True, "message": "property_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        prop = get_object_or_404(Property, id=property_id, is_published=True)
        fav, created = Favourite.objects.get_or_create(user=request.user, property=prop)
        if not created:
            fav.delete()
            return Response({"is_favourited": False, "property_id": prop.id})
        return Response(
            {"is_favourited": True, "property_id": prop.id},
            status=status.HTTP_201_CREATED,
        )
