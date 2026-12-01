from django.contrib.auth.models import (
    AbstractBaseUser,
    BaseUserManager,
    PermissionsMixin,
)
from django.db import models
from common.models import TimeStampedModel


class UserManager(BaseUserManager):
    """Custom manager using email as the unique identifier."""

    def create_user(self, email, name, password=None, role="CUSTOMER", **extra_fields):
        if not email:
            raise ValueError("Users must have an email address.")
        email = self.normalize_email(email).lower()
        user = self.model(email=email, name=name, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        return self.create_user(
            email=email, name=name, password=password, role="ADMIN", **extra_fields
        )


class User(AbstractBaseUser, PermissionsMixin, TimeStampedModel):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        AGENT = "AGENT", "Agent"
        CUSTOMER = "CUSTOMER", "Customer"

    name = models.CharField(max_length=150)
    email = models.EmailField(unique=True, db_index=True)
    phone = models.CharField(max_length=20, blank=True, default="")
    role = models.CharField(
        max_length=20, choices=Role.choices, default=Role.CUSTOMER, db_index=True
    )
    avatar_url = models.URLField(blank=True, default="")
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.email} - {self.role})"


class AgentProfile(TimeStampedModel):
    """Extended profile details for real estate agents / sales executives."""

    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="agent_profile"
    )
    phone = models.CharField(max_length=20, blank=True, default="")
    designation = models.CharField(
        max_length=120, default="Senior Property Consultant"
    )
    specialization = models.CharField(
        max_length=200, default="Residential & Commercial - Faridabad NCR"
    )
    experience_years = models.PositiveIntegerField(default=3)
    city = models.CharField(max_length=80, default="Faridabad")
    bio = models.TextField(blank=True, default="")
    is_available = models.BooleanField(default=True)

    class Meta:
        ordering = ["user__name"]

    def __str__(self):
        return f"{self.user.name} - {self.designation}"
