from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from facilities.models import Facility


class EnergyType(models.TextChoices):
    ELECTRICITY = "electricity", "Electricity"
    NATURAL_GAS = "natural_gas", "Natural Gas"
    WATER = "water", "Water"
    DIESEL = "diesel", "Diesel"
    PETROL = "petrol", "Petrol"
    LPG = "lpg", "LPG"


class EmissionFactor(models.Model):
    """
    Conversion factor used to translate a raw consumption value into
    kilograms of CO2-equivalent emitted, per unit consumed.
    e.g. Electricity: 0.708 kgCO2/kWh (grid average).

    Kept editable (admin-only) since factors vary by region/year and
    are typically published by government/environmental bodies.
    """

    energy_type = models.CharField(max_length=20, choices=EnergyType.choices, unique=True)
    unit = models.CharField(max_length=20, help_text="e.g. kWh, m3, litre")
    factor_kgco2_per_unit = models.DecimalField(
        max_digits=10, decimal_places=5,
        validators=[MinValueValidator(0)],
        help_text="kg CO2-equivalent emitted per 1 unit consumed",
    )
    source = models.CharField(max_length=255, blank=True, help_text="Reference for this factor, e.g. EPA 2024 guidance")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["energy_type"]

    def __str__(self):
        return f"{self.get_energy_type_display()} = {self.factor_kgco2_per_unit} kgCO2/{self.unit}"


class EnergyRecord(models.Model):
    """
    A single energy consumption entry for a facility on a given date.
    Carbon emissions are derived (not stored redundantly) from the
    matching EmissionFactor, so updating a factor recalculates history
    automatically instead of leaving stale numbers.
    """

    facility = models.ForeignKey(Facility, on_delete=models.CASCADE, related_name="energy_records")
    energy_type = models.CharField(max_length=20, choices=EnergyType.choices)
    consumption_value = models.DecimalField(
        max_digits=12, decimal_places=3,
        validators=[MinValueValidator(0)],
    )
    unit = models.CharField(max_length=20)
    recorded_date = models.DateField()
    notes = models.TextField(blank=True)

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="energy_records_logged",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-recorded_date"]
        indexes = [
            models.Index(fields=["facility", "recorded_date"]),
            models.Index(fields=["energy_type"]),
        ]

    def __str__(self):
        return f"{self.facility.code} - {self.energy_type} - {self.recorded_date}"

    @property
    def carbon_emission_kg(self):
        """Calculated CO2-equivalent emission for this record, in kg."""
        try:
            factor = EmissionFactor.objects.get(energy_type=self.energy_type)
        except EmissionFactor.DoesNotExist:
            return None
        return round(float(self.consumption_value) * float(factor.factor_kgco2_per_unit), 3)
