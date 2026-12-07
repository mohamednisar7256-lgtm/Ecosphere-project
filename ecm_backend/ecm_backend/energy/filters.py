import django_filters
from .models import EnergyRecord


class EnergyRecordFilter(django_filters.FilterSet):
    date_from = django_filters.DateFilter(field_name="recorded_date", lookup_expr="gte")
    date_to = django_filters.DateFilter(field_name="recorded_date", lookup_expr="lte")
    min_consumption = django_filters.NumberFilter(field_name="consumption_value", lookup_expr="gte")
    max_consumption = django_filters.NumberFilter(field_name="consumption_value", lookup_expr="lte")

    class Meta:
        model = EnergyRecord
        fields = ["facility", "energy_type", "date_from", "date_to", "min_consumption", "max_consumption"]
