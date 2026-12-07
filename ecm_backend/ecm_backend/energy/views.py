from django.db.models import Sum, F, DecimalField, ExpressionWrapper
from django.db.models.functions import TruncMonth
from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend

from core.permissions import IsAdminOrReadOnly, IsAdmin
from facilities.models import Facility
from .models import EnergyRecord, EmissionFactor
from .filters import EnergyRecordFilter
from .serializers import EnergyRecordSerializer, EmissionFactorSerializer


class EmissionFactorViewSet(viewsets.ModelViewSet):
    """
    /api/emission-factors/  GET (all roles) | POST/PUT/DELETE (admin only)
    Admin-managed reference table used to calculate carbon emissions.
    """
    queryset = EmissionFactor.objects.all()
    serializer_class = EmissionFactorSerializer
    permission_classes = [IsAdminOrReadOnly]


class EnergyRecordViewSet(viewsets.ModelViewSet):
    """
    /api/energy-records/        GET (list, all roles) | POST (admin only)
    /api/energy-records/{id}/   GET | PUT | PATCH | DELETE (admin only for writes)

    Query params supported:
      ?facility=1
      ?energy_type=electricity
      ?date_from=2026-01-01&date_to=2026-06-30
      ?min_consumption=100&max_consumption=5000
      ?search=warehouse
      ?ordering=-recorded_date
    """
    queryset = EnergyRecord.objects.select_related("facility", "recorded_by").all()
    serializer_class = EnergyRecordSerializer
    permission_classes = [IsAdminOrReadOnly]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = EnergyRecordFilter
    search_fields = ["facility__name", "facility__code", "notes"]
    ordering_fields = ["recorded_date", "consumption_value", "created_at"]

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)


class DashboardSummaryView(APIView):
    """
    GET /api/dashboard/summary/

    Aggregated stats for the main dashboard:
      - total facilities, total records
      - total consumption & estimated carbon emissions per energy type
      - month-by-month emission trend (last 12 months of data present)
      - top 5 facilities by carbon emissions

    Available to both admin and user roles (read-only view).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        records = EnergyRecord.objects.select_related("facility")
        factors = {f.energy_type: float(f.factor_kgco2_per_unit) for f in EmissionFactor.objects.all()}

        # Totals by energy type
        totals_by_type = (
            records.values("energy_type")
            .annotate(total_consumption=Sum("consumption_value"))
        )
        emissions_by_type = []
        total_emissions_kg = 0.0
        for row in totals_by_type:
            factor = factors.get(row["energy_type"], 0)
            emissions = float(row["total_consumption"]) * factor
            total_emissions_kg += emissions
            emissions_by_type.append({
                "energy_type": row["energy_type"],
                "total_consumption": float(row["total_consumption"]),
                "estimated_carbon_kg": round(emissions, 2),
            })

        # Facility leaderboard (by estimated emissions)
        facility_totals = []
        for facility in Facility.objects.filter(is_active=True):
            facility_records = records.filter(facility=facility)
            facility_emissions = sum(
                float(r.consumption_value) * factors.get(r.energy_type, 0)
                for r in facility_records
            )
            facility_totals.append({
                "facility_id": facility.id,
                "facility_name": facility.name,
                "facility_code": facility.code,
                "estimated_carbon_kg": round(facility_emissions, 2),
            })
        facility_totals.sort(key=lambda x: x["estimated_carbon_kg"], reverse=True)

        # Monthly trend
        monthly = (
            records.annotate(month=TruncMonth("recorded_date"))
            .values("month", "energy_type")
            .annotate(total_consumption=Sum("consumption_value"))
            .order_by("month")
        )
        trend_map = {}
        for row in monthly:
            month_key = row["month"].strftime("%Y-%m") if row["month"] else "unknown"
            factor = factors.get(row["energy_type"], 0)
            emissions = float(row["total_consumption"]) * factor
            trend_map.setdefault(month_key, 0.0)
            trend_map[month_key] += emissions

        monthly_trend = [
            {"month": month, "estimated_carbon_kg": round(value, 2)}
            for month, value in sorted(trend_map.items())
        ]

        return Response({
            "total_facilities": Facility.objects.filter(is_active=True).count(),
            "total_records": records.count(),
            "total_estimated_carbon_kg": round(total_emissions_kg, 2),
            "emissions_by_energy_type": emissions_by_type,
            "top_facilities_by_emissions": facility_totals[:5],
            "monthly_emissions_trend": monthly_trend,
        })
