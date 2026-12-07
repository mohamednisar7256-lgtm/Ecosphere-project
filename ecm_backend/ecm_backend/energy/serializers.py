from rest_framework import serializers
from .models import EmissionFactor, EnergyRecord


class EmissionFactorSerializer(serializers.ModelSerializer):
    energy_type_display = serializers.CharField(source="get_energy_type_display", read_only=True)

    class Meta:
        model = EmissionFactor
        fields = [
            "id", "energy_type", "energy_type_display", "unit",
            "factor_kgco2_per_unit", "source", "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]


class EnergyRecordSerializer(serializers.ModelSerializer):
    facility_name = serializers.CharField(source="facility.name", read_only=True)
    facility_code = serializers.CharField(source="facility.code", read_only=True)
    recorded_by_username = serializers.CharField(source="recorded_by.username", read_only=True)
    carbon_emission_kg = serializers.SerializerMethodField()

    class Meta:
        model = EnergyRecord
        fields = [
            "id", "facility", "facility_name", "facility_code",
            "energy_type", "consumption_value", "unit", "recorded_date",
            "notes", "recorded_by", "recorded_by_username",
            "carbon_emission_kg", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "recorded_by", "created_at", "updated_at"]

    def get_carbon_emission_kg(self, obj):
        return obj.carbon_emission_kg

    def validate_consumption_value(self, value):
        if value < 0:
            raise serializers.ValidationError("Consumption value cannot be negative.")
        return value

    def validate_recorded_date(self, value):
        from datetime import date
        if value > date.today():
            raise serializers.ValidationError("Recorded date cannot be in the future.")
        return value
