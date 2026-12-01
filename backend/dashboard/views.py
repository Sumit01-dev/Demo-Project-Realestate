from datetime import timedelta
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.serializers import UserSerializer
from common.models import ActivityLog, log_activity
from common.permissions import IsAdminOrAgent, IsAdminRole
from enquiries.models import Enquiry
from enquiries.serializers import EnquiryListSerializer
from leads.models import FollowUp, Lead
from leads.serializers import FollowUpSerializer, LeadSerializer
from properties.models import Property
from properties.serializers import PropertyListSerializer
from .serializers import (
    ActivityLogSerializer,
    AdminUserCreateSerializer,
    AdminUserUpdateSerializer,
    AgentPerformanceSerializer,
)


@extend_schema(responses=OpenApiTypes.OBJECT)
class AdminDashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        total_properties = Property.objects.count()
        active_properties = Property.objects.filter(
            is_published=True, status=Property.Status.AVAILABLE
        ).count()
        sold_rented_properties = Property.objects.filter(
            status__in=[Property.Status.SOLD, Property.Status.RENTED]
        ).count()

        total_enquiries = Enquiry.objects.count()
        total_leads = Lead.objects.count()
        new_leads = Lead.objects.filter(status=Lead.Status.NEW).count()
        contacted_leads = Lead.objects.filter(status=Lead.Status.CONTACTED).count()
        interested_leads = Lead.objects.filter(status=Lead.Status.INTERESTED).count()
        converted_leads = Lead.objects.filter(status=Lead.Status.CONVERTED).count()
        lost_leads = Lead.objects.filter(status=Lead.Status.LOST).count()
        total_agents = User.objects.filter(role=User.Role.AGENT, is_active=True).count()
        total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()

        conversion_rate = (
            round((converted_leads / total_leads) * 100, 1) if total_leads else 0.0
        )

        # Monthly enquiries & conversions (last 6 months)
        six_months_ago = timezone.now() - timedelta(days=180)
        monthly_qs = (
            Lead.objects.filter(created_at__gte=six_months_ago)
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(
                enquiries=Count("id"),
                converted=Count("id", filter=Q(status=Lead.Status.CONVERTED)),
            )
            .order_by("month")
        )
        monthly_enquiries = [
            {
                "month": item["month"].strftime("%b %Y") if item["month"] else "",
                "enquiries": item["enquiries"],
                "converted": item["converted"],
            }
            for item in monthly_qs
        ]

        lead_status_breakdown = [
            {"name": "New", "value": new_leads},
            {"name": "Contacted", "value": contacted_leads},
            {"name": "Interested", "value": interested_leads},
            {"name": "Converted", "value": converted_leads},
            {"name": "Lost", "value": lost_leads},
        ]

        recent_enquiries = EnquiryListSerializer(
            Enquiry.objects.select_related("property", "lead").order_by("-created_at")[:6],
            many=True,
        ).data

        recent_activities = ActivityLogSerializer(
            ActivityLog.objects.select_related("user").order_by("-timestamp")[:8],
            many=True,
        ).data

        return Response(
            {
                "kpis": {
                    "total_properties": total_properties,
                    "active_properties": active_properties,
                    "sold_rented_properties": sold_rented_properties,
                    "total_enquiries": total_enquiries,
                    "total_leads": total_leads,
                    "new_leads": new_leads,
                    "contacted_leads": contacted_leads,
                    "interested_leads": interested_leads,
                    "converted_leads": converted_leads,
                    "lost_leads": lost_leads,
                    "total_agents": total_agents,
                    "total_customers": total_customers,
                    "conversion_rate": conversion_rate,
                },
                "monthly_enquiries": monthly_enquiries,
                "lead_status_breakdown": lead_status_breakdown,
                "recent_enquiries": recent_enquiries,
                "recent_activities": recent_activities,
            }
        )


class AdminUserListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminRole]
    queryset = User.objects.select_related("agent_profile").order_by("-created_at")
    search_fields = ["name", "email", "phone"]
    filterset_fields = ["role", "is_active"]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return AdminUserCreateSerializer
        return UserSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        log_activity(
            request.user,
            f"Created {user.role} account for {user.name}",
            "User",
            user.id,
        )
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class AdminUserDetailUpdateView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminRole]
    queryset = User.objects.select_related("agent_profile")

    def get_serializer_class(self):
        if self.request.method in ("PATCH", "PUT"):
            return AdminUserUpdateSerializer
        return UserSerializer

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        log_activity(
            request.user,
            f"Updated user '{user.name}' (active={user.is_active}, role={user.role})",
            "User",
            user.id,
        )
        return Response(UserSerializer(user).data)


class AdminAgentListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = AgentPerformanceSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            User.objects.filter(role=User.Role.AGENT)
            .select_related("agent_profile")
            .annotate(
                assigned_leads_count=Count("assigned_leads", distinct=True),
                converted_leads_count=Count(
                    "assigned_leads",
                    filter=Q(assigned_leads__status=Lead.Status.CONVERTED),
                    distinct=True,
                ),
                active_leads_count=Count(
                    "assigned_leads",
                    filter=Q(
                        assigned_leads__status__in=[
                            Lead.Status.NEW,
                            Lead.Status.CONTACTED,
                            Lead.Status.INTERESTED,
                        ]
                    ),
                    distinct=True,
                ),
            )
            .order_by("name")
        )


@extend_schema(responses=OpenApiTypes.OBJECT)
class AdminReportsView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        by_city = list(
            Property.objects.values("city")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        by_type = list(
            Property.objects.values("property_type")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        by_source = list(
            Lead.objects.values("lead_source")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        agents = AgentPerformanceSerializer(
            User.objects.filter(role=User.Role.AGENT)
            .select_related("agent_profile")
            .annotate(
                assigned_leads_count=Count("assigned_leads", distinct=True),
                converted_leads_count=Count(
                    "assigned_leads",
                    filter=Q(assigned_leads__status=Lead.Status.CONVERTED),
                    distinct=True,
                ),
                active_leads_count=Count(
                    "assigned_leads",
                    filter=Q(
                        assigned_leads__status__in=[
                            Lead.Status.NEW,
                            Lead.Status.CONTACTED,
                            Lead.Status.INTERESTED,
                        ]
                    ),
                    distinct=True,
                ),
            ),
            many=True,
        ).data
        return Response(
            {
                "properties_by_city": by_city,
                "properties_by_type": by_type,
                "leads_by_source": by_source,
                "agent_performance": agents,
            }
        )


class AdminActivityListView(generics.ListAPIView):
    permission_classes = [IsAdminRole]
    serializer_class = ActivityLogSerializer
    queryset = ActivityLog.objects.select_related("user").order_by("-timestamp")


@extend_schema(responses=OpenApiTypes.OBJECT)
class AgentDashboardView(APIView):
    permission_classes = [IsAdminOrAgent]

    def get(self, request):
        user = request.user
        leads_qs = Lead.objects.filter(assigned_agent=user).select_related(
            "property", "enquiry", "assigned_agent"
        )
        assigned_count = leads_qs.count()
        new_count = leads_qs.filter(status=Lead.Status.NEW).count()
        converted_count = leads_qs.filter(status=Lead.Status.CONVERTED).count()

        today = timezone.localdate()
        pending_followups_qs = (
            FollowUp.objects.filter(
                lead__assigned_agent=user,
                status=FollowUp.Status.SCHEDULED,
                follow_up_date__gte=today,
            )
            .select_related("lead", "agent")
            .order_by("follow_up_date")
        )

        assigned_properties = Property.objects.filter(
            assigned_agent=user, is_published=True
        ).prefetch_related("images", "property_amenities__amenity")[:6]

        recent_activities = ActivityLogSerializer(
            ActivityLog.objects.filter(user=user).order_by("-timestamp")[:8],
            many=True,
        ).data

        return Response(
            {
                "kpis": {
                    "assigned_leads": assigned_count,
                    "new_leads": new_count,
                    "pending_followups": pending_followups_qs.count(),
                    "converted_leads": converted_count,
                },
                "recent_leads": LeadSerializer(leads_qs[:8], many=True).data,
                "upcoming_followups": FollowUpSerializer(
                    pending_followups_qs[:6], many=True
                ).data,
                "assigned_properties": PropertyListSerializer(
                    assigned_properties, many=True, context={"request": request}
                ).data,
                "recent_activities": recent_activities,
            }
        )


class PublicAgentListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            User.objects.filter(role=User.Role.AGENT, is_active=True)
            .select_related("agent_profile")
            .order_by("name")
        )
