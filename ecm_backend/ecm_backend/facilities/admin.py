from django.contrib import admin
from .models import Facility


@admin.register(Facility)
class FacilityAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "facility_type", "city", "country", "is_active")
    list_filter = ("facility_type", "is_active", "country")
    search_fields = ("name", "code", "location")
