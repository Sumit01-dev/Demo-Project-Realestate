from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import AgentProfile, User


class AgentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgentProfile
        fields = (
            "id",
            "phone",
            "designation",
            "specialization",
            "experience_years",
            "city",
            "bio",
            "is_available",
        )


class UserSerializer(serializers.ModelSerializer):
    agent_profile = AgentProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "name",
            "email",
            "phone",
            "role",
            "avatar_url",
            "is_active",
            "created_at",
            "agent_profile",
        )
        read_only_fields = ("id", "email", "role", "is_active", "created_at")


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        # Strictly force CUSTOMER role on public registration
        user = User.objects.create_user(
            email=validated_data["email"],
            name=validated_data["name"].strip(),
            phone=validated_data.get("phone", "").strip(),
            password=validated_data["password"],
            role=User.Role.CUSTOMER,
        )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    expected_role = serializers.ChoiceField(
        choices=User.Role.choices, required=False, allow_blank=True
    )

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")
        expected_role = (attrs.get("expected_role") or "").strip().upper()

        user = authenticate(email=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been deactivated.")
        if expected_role and user.role != expected_role:
            portal_map = {
                "CUSTOMER": "/login (Customer Login)",
                "AGENT": "/agent/login (Agent Portal)",
                "ADMIN": "/admin/login (Admin CRM)",
            }
            raise serializers.ValidationError(
                f"This account has role {user.role}. Please sign in via {portal_map.get(user.role, 'your role login page')}."
            )

        refresh = RefreshToken.for_user(user)
        return {
            "user": UserSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }


class MeUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("name", "phone", "avatar_url")
