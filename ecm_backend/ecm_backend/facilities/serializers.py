from rest_framework import serializers
from .models import Facility


class FacilitySerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)
    energy_record_count = serializers.SerializerMethodField()

    class Meta:
        model = Facility
        fields = [
            "id", "name", "code", "facility_type", "location", "city",
            "country", "is_active", "created_by", "created_by_username",
            "created_at", "updated_at", "energy_record_count",
        ]
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]

    def get_energy_record_count(self, obj):
        return obj.energy_records.count()
