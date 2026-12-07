from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("username", "email", "role", "department", "is_active", "date_joined")
    list_filter = ("role", "is_active", "department")
    fieldsets = UserAdmin.fieldsets + (
        ("Role & Organization", {"fields": ("role", "department", "phone_number")}),
    )
