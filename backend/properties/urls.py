from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AmenityListView,
    FavouriteListView,
    FavouriteToggleView,
    PropertyViewSet,
)

router = DefaultRouter()
router.register("properties", PropertyViewSet, basename="property")

urlpatterns = [
    path("", include(router.urls)),
    path("amenities/", AmenityListView.as_view(), name="amenity-list"),
    path("favourites/", FavouriteListView.as_view(), name="favourite-list"),
    path("favourites/toggle/", FavouriteToggleView.as_view(), name="favourite-toggle"),
]
