from django.conf import settings
from django.db import models
from common.models import TimeStampedModel
from enquiries.models import Enquiry
from properties.models import Property


class Lead(TimeStampedModel):
    class Priority(models.TextChoices):
        LOW = "LOW", "Low"
        MEDIUM = "MEDIUM", "Medium"
        HIGH = "HIGH", "High"

    class Status(models.TextChoices):
        NEW = "NEW", "New"
        CONTACTED = "CONTACTED", "Contacted"
        INTERESTED = "INTERESTED", "Interested"
        CONVERTED = "CONVERTED", "Converted"
        LOST = "LOST", "Lost"

    enquiry = models.OneToOneField(
        Enquiry, on_delete=models.CASCADE, related_name="lead"
    )
    property = models.ForeignKey(
        Property,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="leads",
    )
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="leads",
    )
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20)
    assigned_agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_leads",
    )
    lead_source = models.CharField(max_length=20, default="WEBSITE")
    priority = models.CharField(
        max_length=10, choices=Priority.choices, default=Priority.MEDIUM, db_index=True
    )
    status = models.CharField(
        max_length=15, choices=Status.choices, default=Status.NEW, db_index=True
    )
    notes = models.TextField(blank=True, default="")
    next_follow_up_date = models.DateField(null=True, blank=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["assigned_agent", "status"]),
            models.Index(fields=["status", "created_at"]),
        ]

    def __str__(self):
        return f"Lead #{self.id} - {self.customer_name} ({self.status})"


class FollowUp(TimeStampedModel):
    class Status(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        COMPLETED = "COMPLETED", "Completed"
        MISSED = "MISSED", "Missed"

    lead = models.ForeignKey(
        Lead, on_delete=models.CASCADE, related_name="followups"
    )
    agent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="followups",
    )
    follow_up_date = models.DateField(db_index=True)
    notes = models.TextField()
    status = models.CharField(
        max_length=15, choices=Status.choices, default=Status.SCHEDULED
    )

    class Meta:
        ordering = ["-follow_up_date", "-created_at"]

    def __str__(self):
        return f"FollowUp for Lead #{self.lead_id} on {self.follow_up_date}"
