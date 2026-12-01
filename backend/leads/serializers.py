from rest_framework import serializers
from accounts.models import User
from .models import FollowUp, Lead


class FollowUpSerializer(serializers.ModelSerializer):
    agent_name = serializers.CharField(source="agent.name", read_only=True, default="")

    class Meta:
        model = FollowUp
        fields = (
            "id",
            "lead",
            "agent",
            "agent_name",
            "follow_up_date",
            "notes",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "lead", "agent", "agent_name", "created_at")


class LeadSerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(
        source="property.title", read_only=True, default="General Enquiry"
    )
    property_city = serializers.CharField(source="property.city", read_only=True, default="")
    property_sector = serializers.CharField(
        source="property.sector_locality", read_only=True, default=""
    )
    property_price = serializers.DecimalField(
        source="property.price", max_digits=14, decimal_places=2, read_only=True, default=None
    )
    assigned_agent_name = serializers.CharField(
        source="assigned_agent.name", read_only=True, default="Unassigned"
    )
    assigned_agent_email = serializers.CharField(
        source="assigned_agent.email", read_only=True, default=""
    )
    enquiry_message = serializers.CharField(source="enquiry.message", read_only=True, default="")
    followups = FollowUpSerializer(many=True, read_only=True)

    class Meta:
        model = Lead
        fields = (
            "id",
            "enquiry",
            "enquiry_message",
            "property",
            "property_title",
            "property_city",
            "property_sector",
            "property_price",
            "customer",
            "customer_name",
            "customer_email",
            "customer_phone",
            "assigned_agent",
            "assigned_agent_name",
            "assigned_agent_email",
            "lead_source",
            "priority",
            "status",
            "notes",
            "next_follow_up_date",
            "followups",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "enquiry",
            "property",
            "customer",
            "customer_name",
            "customer_email",
            "customer_phone",
            "assigned_agent",
            "lead_source",
            "created_at",
            "updated_at",
        )


class LeadAssignSerializer(serializers.Serializer):
    agent_id = serializers.IntegerField()

    def validate_agent_id(self, value):
        try:
            agent = User.objects.get(id=value, role=User.Role.AGENT, is_active=True)
        except User.DoesNotExist as exc:
            raise serializers.ValidationError("Active agent not found.") from exc
        return agent
