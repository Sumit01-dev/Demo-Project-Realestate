from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from common.models import log_activity
from common.throttles import EnquiryRateThrottle
from leads.models import Lead
from .models import Enquiry
from .serializers import EnquiryCreateSerializer, EnquiryListSerializer


class EnquiryListCreateView(generics.ListCreateAPIView):
    search_fields = ["name", "email", "phone", "message", "property__title"]
    ordering_fields = ["created_at", "status"]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.request.method == "POST":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_throttles(self):
        if self.request.method == "POST":
            return [EnquiryRateThrottle()]
        return []

    def get_serializer_class(self):
        if self.request.method == "POST":
            return EnquiryCreateSerializer
        return EnquiryListSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Enquiry.objects.none()
        user = self.request.user
        base = Enquiry.objects.select_related("property", "customer", "lead")
        if user.role == "ADMIN":
            return base
        if user.role == "AGENT":
            return base.filter(lead__assigned_agent=user)
        return base.filter(customer=user)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = request.user if request.user.is_authenticated else None
        enquiry = serializer.save(customer=customer)

        prop = enquiry.property
        assigned_agent = prop.assigned_agent if prop and prop.assigned_agent else None

        lead = Lead.objects.create(
            enquiry=enquiry,
            property=prop,
            customer=customer,
            customer_name=enquiry.name,
            customer_email=enquiry.email,
            customer_phone=enquiry.phone,
            assigned_agent=assigned_agent,
            lead_source=enquiry.source,
            status=Lead.Status.NEW,
            priority=Lead.Priority.MEDIUM,
        )

        prop_label = prop.title if prop else "General Enquiry"
        log_activity(
            customer,
            f"Submitted enquiry for '{prop_label}'",
            "Enquiry",
            enquiry.id,
            {"lead_id": lead.id},
        )

        # Safe non-blocking console/SMTP notification
        send_mail(
            subject=f"EstatePro New Enquiry: {prop_label}",
            message=(
                f"New enquiry from {enquiry.name} ({enquiry.phone}, {enquiry.email}).\n"
                f"Message: {enquiry.message}"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.DEFAULT_FROM_EMAIL],
            fail_silently=True,
        )

        output = EnquiryListSerializer(enquiry).data
        return Response(output, status=status.HTTP_201_CREATED)
