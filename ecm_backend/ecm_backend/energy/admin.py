from django.contrib import admin
from .models import EmissionFactor, EnergyRecord


@admin.register(EmissionFactor)
class EmissionFactorAdmin(admin.ModelAdmin):
    list_display = ("energy_type", "factor_kgco2_per_unit", "unit", "updated_at")


@admin.register(EnergyRecord)
class EnergyRecordAdmin(admin.ModelAdmin):
    list_display = ("facility", "energy_type", "consumption_value", "unit", "recorded_date", "recorded_by")
    list_filter = ("energy_type", "facility")
    search_fields = ("facility__name", "facility__code", "notes")
    date_hierarchy = "recorded_date"
