from django.urls import path
from .views import (
    AdminActivityListView,
    AdminAgentListView,
    AdminDashboardView,
    AdminReportsView,
    AdminUserDetailUpdateView,
    AdminUserListCreateView,
    AgentDashboardView,
    PublicAgentListView,
)

urlpatterns = [
    path("admin/dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
    path("admin/users/", AdminUserListCreateView.as_view(), name="admin-users"),
    path("admin/users/<int:pk>/", AdminUserDetailUpdateView.as_view(), name="admin-user-detail"),
    path("admin/agents/", AdminAgentListView.as_view(), name="admin-agents"),
    path("admin/reports/", AdminReportsView.as_view(), name="admin-reports"),
    path("admin/activities/", AdminActivityListView.as_view(), name="admin-activities"),
    path("agent/dashboard/", AgentDashboardView.as_view(), name="agent-dashboard"),
    path("public/agents/", PublicAgentListView.as_view(), name="public-agents"),
]
