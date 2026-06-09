from rest_framework.permissions import BasePermission


class IsClient(BasePermission):
    """Allows access only to users with the CLIENT role."""
    message = 'Access restricted to clients only.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'CLIENT')


class IsVendor(BasePermission):
    """Allows access only to users with the VENDOR role."""
    message = 'Access restricted to vendors only.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'VENDOR')


class IsAdminUserRole(BasePermission):
    """Allows access only to users with the ADMIN role."""
    message = 'Access restricted to administrators only.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'ADMIN')
