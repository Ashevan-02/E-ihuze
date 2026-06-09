from rest_framework.permissions import BasePermission


class IsOwnerOrAdmin(BasePermission):
    """Allows access only to the owner of the object or an admin."""
    message = 'You do not have permission to access this resource.'

    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        # obj could be a User, ClientProfile, or VendorProfile
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return obj == request.user
