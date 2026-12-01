import csv
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from common.models import log_activity
from common.permissions import IsAdminOrAgent, IsAdminRole
from enquiries.models import Enquiry
from .models import FollowUp, Lead
from .serializers import FollowUpSerializer, LeadAssignSerializer, LeadSerializer


def _assert_lead_access(user, lead):
    if user.role == "ADMIN":
        return
    if user.role == "AGENT" and lead.assigned_agent_id == user.id:
        return
    raise PermissionDenied("You do not have permission to access this lead.")


class LeadListView(generics.ListAPIView):
    permission_classes = [IsAdminOrAgent]
    serializer_class = LeadSerializer
    search_fields = ["customer_name", "customer_email", "customer_phone", "property__title", "notes"]
    ordering_fields = ["created_at", "next_follow_up_date", "priority", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Lead.objects.none()
        user = self.request.user
        qs = Lead.objects.select_related(
            "enquiry", "property", "assigned_agent", "customer"
        ).prefetch_related("followups__agent")

        if user.role == "AGENT":
            qs = qs.filter(assigned_agent=user)

        params = self.request.query_params
        status_param = params.get("status")
        priority_param = params.get("priority")
        agent_param = params.get("assigned_agent")
        date_from = params.get("date_from")
        date_to = params.get("date_to")

        if status_param:
            qs = qs.filter(status__iexact=status_param)
        if priority_param:
            qs = qs.filter(priority__iexact=priority_param)
        if agent_param and user.role == "ADMIN":
            if agent_param == "unassigned":
                qs = qs.filter(assigned_agent__isnull=True)
            else:
                qs = qs.filter(assigned_agent_id=agent_param)
        if date_from:
            qs = qs.filter(created_at__date__gte=date_from)
        if date_to:
            qs = qs.filter(created_at__date__lte=date_to)

        return qs


class LeadDetailUpdateView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminOrAgent]
    serializer_class = LeadSerializer
    queryset = Lead.objects.select_related(
        "enquiry", "property", "assigned_agent", "customer"
    ).prefetch_related("followups__agent")

    def get_object(self):
        lead = super().get_object()
        _assert_lead_access(self.request.user, lead)
        return lead

    def perform_update(self, serializer):
        lead = serializer.save()
        # Sync parent enquiry status cleanly
        if lead.status in (Lead.Status.CONVERTED, Lead.Status.LOST):
            lead.enquiry.status = Enquiry.Status.CLOSED
            lead.enquiry.save(update_fields=["status"])
        elif lead.status != Lead.Status.NEW:
            lead.enquiry.status = Enquiry.Status.IN_PROGRESS
            lead.enquiry.save(update_fields=["status"])

        log_activity(
            self.request.user,
            f"Updated Lead #{lead.id} status to {lead.status}",
            "Lead",
            lead.id,
        )


class LeadAssignView(APIView):
    permission_classes = [IsAdminRole]
    serializer_class = LeadAssignSerializer

    def post(self, request, pk):
        lead = get_object_or_404(Lead, pk=pk)
        serializer = LeadAssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        agent = serializer.validated_data["agent_id"]

        lead.assigned_agent = agent
        lead.save(update_fields=["assigned_agent", "updated_at"])

        log_activity(
            request.user,
            f"Assigned Lead #{lead.id} ({lead.customer_name}) to {agent.name}",
            "Lead",
            lead.id,
            {"agent_id": agent.id},
        )
        return Response(LeadSerializer(lead).data, status=status.HTTP_200_OK)


class LeadFollowUpListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminOrAgent]
    serializer_class = FollowUpSerializer
    pagination_class = None

    def _get_lead(self):
        lead = get_object_or_404(Lead, pk=self.kwargs["pk"])
        _assert_lead_access(self.request.user, lead)
        return lead

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return FollowUp.objects.none()
        lead = self._get_lead()
        return FollowUp.objects.filter(lead=lead).select_related("agent")

    def perform_create(self, serializer):
        lead = self._get_lead()
        followup = serializer.save(lead=lead, agent=self.request.user)
        if followup.status == FollowUp.Status.SCHEDULED:
            lead.next_follow_up_date = followup.follow_up_date
            lead.save(update_fields=["next_follow_up_date", "updated_at"])
        log_activity(
            self.request.user,
            f"Added follow-up on {followup.follow_up_date} for Lead #{lead.id}",
            "FollowUp",
            followup.id,
        )


@extend_schema(responses=OpenApiTypes.STR)
class LeadExportCSVView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        leads = Lead.objects.select_related("property", "assigned_agent").order_by("-created_at")
        status_filter = request.query_params.get("status")
        if status_filter:
            leads = leads.filter(status__iexact=status_filter)

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="estatepro-leads.csv"'
        writer = csv.writer(response)
        writer.writerow(
            [
                "Lead ID",
                "Customer Name",
                "Email",
                "Phone",
                "Property",
                "City",
                "Assigned Agent",
                "Source",
                "Priority",
                "Status",
                "Next Follow-up",
                "Created At",
            ]
        )
        for lead in leads:
            writer.writerow(
                [
                    lead.id,
                    lead.customer_name,
                    lead.customer_email,
                    lead.customer_phone,
                    lead.property.title if lead.property else "General",
                    lead.property.city if lead.property else "",
                    lead.assigned_agent.name if lead.assigned_agent else "Unassigned",
                    lead.lead_source,
                    lead.priority,
                    lead.status,
                    lead.next_follow_up_date or "",
                    lead.created_at.strftime("%Y-%m-%d %H:%M"),
                ]
            )
        return response
