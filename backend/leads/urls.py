from django.urls import path
from .views import (
    LeadAssignView,
    LeadDetailUpdateView,
    LeadExportCSVView,
    LeadFollowUpListCreateView,
    LeadListView,
)

urlpatterns = [
    path("leads/", LeadListView.as_view(), name="lead-list"),
    path("leads/export/", LeadExportCSVView.as_view(), name="lead-export"),
    path("leads/<int:pk>/", LeadDetailUpdateView.as_view(), name="lead-detail"),
    path("leads/<int:pk>/assign/", LeadAssignView.as_view(), name="lead-assign"),
    path("leads/<int:pk>/followups/", LeadFollowUpListCreateView.as_view(), name="lead-followups"),
]
