from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from accounts.models import AgentProfile, User
from accounts.serializers import AgentProfileSerializer
from common.models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.name", read_only=True, default="System")
    user_role = serializers.CharField(source="user.role", read_only=True, default="")

    class Meta:
        model = ActivityLog
        fields = (
            "id",
            "user",
            "user_name",
            "user_role",
            "action",
            "target_type",
            "target_id",
            "metadata",
            "timestamp",
        )


class AdminUserCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=User.Role.choices, default=User.Role.AGENT)
    designation = serializers.CharField(
        max_length=120, required=False, default="Property Consultant"
    )
    specialization = serializers.CharField(
        max_length=200, required=False, default="Faridabad & Delhi NCR"
    )
    experience_years = serializers.IntegerField(required=False, min_value=0, default=2)
    city = serializers.CharField(max_length=80, required=False, default="Faridabad")
    bio = serializers.CharField(required=False, allow_blank=True, default="")

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        designation = validated_data.pop("designation", "Property Consultant")
        specialization = validated_data.pop("specialization", "Faridabad & Delhi NCR")
        experience_years = validated_data.pop("experience_years", 2)
        city = validated_data.pop("city", "Faridabad")
        bio = validated_data.pop("bio", "")

        user = User.objects.create_user(**validated_data)
        if user.role == User.Role.AGENT:
            AgentProfile.objects.create(
                user=user,
                phone=user.phone,
                designation=designation,
                specialization=specialization,
                experience_years=experience_years,
                city=city,
                bio=bio,
            )
        return user


class AdminUserUpdateSerializer(serializers.ModelSerializer):
    designation = serializers.CharField(required=False)
    city = serializers.CharField(required=False)

    class Meta:
        model = User
        fields = ("name", "phone", "role", "is_active", "avatar_url", "designation", "city")

    def update(self, instance, validated_data):
        designation = validated_data.pop("designation", None)
        city = validated_data.pop("city", None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if instance.role == User.Role.AGENT:
            profile, _ = AgentProfile.objects.get_or_create(
                user=instance, defaults={"phone": instance.phone}
            )
            if designation is not None:
                profile.designation = designation
            if city is not None:
                profile.city = city
            profile.phone = instance.phone
            profile.save()
        return instance


class AgentPerformanceSerializer(serializers.ModelSerializer):
    agent_profile = AgentProfileSerializer(read_only=True)
    assigned_leads_count = serializers.IntegerField(read_only=True, default=0)
    converted_leads_count = serializers.IntegerField(read_only=True, default=0)
    active_leads_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = User
        fields = (
            "id",
            "name",
            "email",
            "phone",
            "avatar_url",
            "is_active",
            "created_at",
            "agent_profile",
            "assigned_leads_count",
            "converted_leads_count",
            "active_leads_count",
        )
