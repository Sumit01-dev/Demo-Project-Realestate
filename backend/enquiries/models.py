from django.conf import settings
from django.db import models
from common.models import TimeStampedModel
from properties.models import Property


class Enquiry(TimeStampedModel):
    class Source(models.TextChoices):
        WEBSITE = "WEBSITE", "Website"
        WHATSAPP = "WHATSAPP", "WhatsApp"
        PHONE = "PHONE", "Phone"
        DIRECT = "DIRECT", "Direct"

    class Status(models.TextChoices):
        NEW = "NEW", "New"
        IN_PROGRESS = "IN_PROGRESS", "In Progress"
        CLOSED = "CLOSED", "Closed"

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    message = models.TextField()
    source = models.CharField(
        max_length=20, choices=Source.choices, default=Source.WEBSITE
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.NEW, db_index=True
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Enquiries"
        indexes = [
            models.Index(fields=["email", "property", "created_at"]),
        ]

    def __str__(self):
        prop_title = self.property.title if self.property else "General Contact"
        return f"Enquiry by {self.name} for {prop_title}"
