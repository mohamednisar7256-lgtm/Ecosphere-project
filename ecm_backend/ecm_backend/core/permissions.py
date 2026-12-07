from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    """Grants access only to authenticated users with role == 'admin'."""

    message = "Only admin users can perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, "role", None) == "admin"
        )


class IsAdminOrReadOnly(BasePermission):
    """
    Read-only (GET/HEAD/OPTIONS) access for any authenticated user.
    Write access (POST/PUT/PATCH/DELETE) restricted to admin role only.
    """

    message = "Read-only access. Only admin users can create, edit, or delete records."

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return getattr(request.user, "role", None) == "admin"
