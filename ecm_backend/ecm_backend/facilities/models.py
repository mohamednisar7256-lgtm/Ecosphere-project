from django.conf import settings
from django.db import models


class Facility(models.Model):
    """
    A physical site/department whose energy consumption is tracked
    (e.g. a factory, office branch, warehouse).
    """

    class FacilityType(models.TextChoices):
        OFFICE = "office", "Office"
        FACTORY = "factory", "Factory"
        WAREHOUSE = "warehouse", "Warehouse"
        DATA_CENTER = "data_center", "Data Center"
        RETAIL = "retail", "Retail Outlet"
        OTHER = "other", "Other"

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=20, unique=True, help_text="Short unique facility code, e.g. FAC-001")
    facility_type = models.CharField(max_length=20, choices=FacilityType.choices, default=FacilityType.OFFICE)
    location = models.CharField(max_length=255)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="facilities_created",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} - {self.name}"
