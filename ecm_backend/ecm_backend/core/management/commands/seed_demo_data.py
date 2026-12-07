from datetime import date, timedelta
import random

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from facilities.models import Facility
from energy.models import EmissionFactor, EnergyRecord, EnergyType

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds demo users, facilities, emission factors, and energy records."

    def handle(self, *args, **options):
        self.stdout.write("Seeding demo data...")

        # --- Users (matches the frontend demo hint: admin/admin123, user/user123) ---
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@greenpulse.example",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "department": "Sustainability Ops",
            },
        )
        if created or not admin_user.check_password("admin123"):
            admin_user.set_password("admin123")
            admin_user.role = User.Role.ADMIN
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.save()
        self.stdout.write(self.style.SUCCESS(f"  admin user ready: admin / admin123"))

        normal_user, created = User.objects.get_or_create(
            username="user",
            defaults={
                "email": "user@greenpulse.example",
                "role": User.Role.USER,
                "department": "Facilities Reporting",
            },
        )
        if created or not normal_user.check_password("user123"):
            normal_user.set_password("user123")
            normal_user.role = User.Role.USER
            normal_user.save()
        self.stdout.write(self.style.SUCCESS(f"  read-only user ready: user / user123"))

        # --- Emission factors (approximate reference values) ---
        factor_data = [
            (EnergyType.ELECTRICITY, "kWh", 0.708, "Grid average, national estimate"),
            (EnergyType.NATURAL_GAS, "m3", 2.03, "Standard combustion factor"),
            (EnergyType.WATER, "kilolitre", 0.344, "Supply + treatment estimate"),
            (EnergyType.DIESEL, "litre", 2.68, "Standard combustion factor"),
            (EnergyType.PETROL, "litre", 2.31, "Standard combustion factor"),
            (EnergyType.LPG, "kg", 2.98, "Standard combustion factor"),
        ]
        for energy_type, unit, factor, source in factor_data:
            EmissionFactor.objects.update_or_create(
                energy_type=energy_type,
                defaults={"unit": unit, "factor_kgco2_per_unit": factor, "source": source},
            )
        self.stdout.write(self.style.SUCCESS(f"  {len(factor_data)} emission factors ready"))

        # --- Facilities ---
        facility_data = [
            ("FAC-001", "Chennai Manufacturing Plant", Facility.FacilityType.FACTORY, "Chennai", "India"),
            ("FAC-002", "Bengaluru Tech Park", Facility.FacilityType.OFFICE, "Bengaluru", "India"),
            ("FAC-003", "Mumbai Distribution Warehouse", Facility.FacilityType.WAREHOUSE, "Mumbai", "India"),
        ]
        facilities = []
        for code, name, ftype, city, country in facility_data:
            facility, _ = Facility.objects.update_or_create(
                code=code,
                defaults={
                    "name": name,
                    "facility_type": ftype,
                    "location": f"{name}, {city}",
                    "city": city,
                    "country": country,
                    "created_by": admin_user,
                },
            )
            facilities.append(facility)
        self.stdout.write(self.style.SUCCESS(f"  {len(facilities)} facilities ready"))

        # --- Energy records: last 6 months, a few entries per facility ---
        if EnergyRecord.objects.count() < 10:
            energy_types = [EnergyType.ELECTRICITY, EnergyType.NATURAL_GAS, EnergyType.WATER, EnergyType.DIESEL]
            today = date.today()
            created_count = 0
            for month_offset in range(6):
                record_date = today.replace(day=1) - timedelta(days=month_offset * 30)
                for facility in facilities:
                    for energy_type in energy_types:
                        EnergyRecord.objects.create(
                            facility=facility,
                            energy_type=energy_type,
                            consumption_value=round(random.uniform(500, 5000), 2),
                            unit={
                                EnergyType.ELECTRICITY: "kWh",
                                EnergyType.NATURAL_GAS: "m3",
                                EnergyType.WATER: "kilolitre",
                                EnergyType.DIESEL: "litre",
                            }[energy_type],
                            recorded_date=record_date,
                            recorded_by=admin_user,
                            notes="Seeded demo record",
                        )
                        created_count += 1
            self.stdout.write(self.style.SUCCESS(f"  {created_count} energy records created"))
        else:
            self.stdout.write("  energy records already present, skipping")

        self.stdout.write(self.style.SUCCESS("Done. Demo data ready."))
