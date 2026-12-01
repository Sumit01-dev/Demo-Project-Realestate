from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Allows access only to authenticated users with the ADMIN role."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == "ADMIN"
        )


class IsAgentRole(BasePermission):
    """Allows access only to authenticated users with the AGENT role."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == "AGENT"
        )


class IsCustomerRole(BasePermission):
    """Allows access only to authenticated users with the CUSTOMER role."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == "CUSTOMER"
        )


class IsAdminOrAgent(BasePermission):
    """Allows access to authenticated ADMIN or AGENT users."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role in ("ADMIN", "AGENT")
        )
