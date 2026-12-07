from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import EnergyRecordViewSet, EmissionFactorViewSet, DashboardSummaryView

router = DefaultRouter()
router.register("energy-records", EnergyRecordViewSet, basename="energy-record")
router.register("emission-factors", EmissionFactorViewSet, basename="emission-factor")

urlpatterns = [
    path("dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard-summary"),
] + router.urls
