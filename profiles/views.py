from rest_framework import status
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdminUserRole, IsClient, IsVendor
from .models import ClientProfile, VendorProfile
from .permissions import IsOwnerOrAdmin
from .serializers import (
    ClientProfileSerializer,
    UserDetailSerializer,
    UserListSerializer,
    UserUpdateSerializer,
    VendorProfileSerializer,
)


# ---------------------------------------------------------------------------
# User Management
# ---------------------------------------------------------------------------

class UserListView(APIView):
    """GET /api/users/ — Admin only: list all users."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data)


class UserDetailView(APIView):
    """GET /api/users/{id}/ — Admin or owner: view a user."""
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def get(self, request, pk):
        user = _get_user(pk)
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        self.check_object_permissions(request, user)
        return Response(UserDetailSerializer(user).data)


class UserUpdateView(APIView):
    """PUT /api/users/{id}/ — Admin or owner: update a user."""
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def put(self, request, pk):
        user = _get_user(pk)
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        self.check_object_permissions(request, user)
        serializer = UserUpdateSerializer(user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(UserDetailSerializer(user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserDeleteView(APIView):
    """
    DELETE /api/users/{id}/ — Admin only: deactivate a user.
    Does NOT permanently delete. Sets is_active=False instead.
    """
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def delete(self, request, pk):
        user = _get_user(pk)
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.is_active = False
        user.save()
        return Response(
            {'message': f'Account for {user.email} has been deactivated.'},
            status=status.HTTP_200_OK
        )


# ---------------------------------------------------------------------------
# Own Profile (me)
# ---------------------------------------------------------------------------

class MeView(APIView):
    """GET /api/users/me/ — Return current user's info."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserDetailSerializer(request.user).data)

    def put(self, request):
        serializer = UserUpdateSerializer(
            request.user, data=request.data, partial=True, context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(UserDetailSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Client Profile
# ---------------------------------------------------------------------------

class ClientProfileView(APIView):
    """
    GET /api/users/client-profile/ — View own client profile.
    PUT /api/users/client-profile/ — Update own client profile.
    """
    permission_classes = [IsAuthenticated, IsClient]

    def _get_or_create_profile(self, user):
        profile, _ = ClientProfile.objects.get_or_create(user=user)
        return profile

    def get(self, request):
        profile = self._get_or_create_profile(request.user)
        return Response(ClientProfileSerializer(profile).data)

    def put(self, request):
        profile = self._get_or_create_profile(request.user)
        serializer = ClientProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Vendor Profile
# ---------------------------------------------------------------------------

class VendorProfileView(APIView):
    """
    GET /api/users/vendor-profile/ — View own vendor profile.
    PUT /api/users/vendor-profile/ — Update own vendor profile.
    """
    permission_classes = [IsAuthenticated, IsVendor]

    def _get_or_create_profile(self, user):
        profile, _ = VendorProfile.objects.get_or_create(
            user=user,
            defaults={'business_name': user.get_full_name() or user.username}
        )
        return profile

    def get(self, request):
        profile = self._get_or_create_profile(request.user)
        return Response(VendorProfileSerializer(profile).data)

    def put(self, request):
        profile = self._get_or_create_profile(request.user)
        serializer = VendorProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Vendor Verification (Admin only)
# ---------------------------------------------------------------------------

class VendorVerifyView(APIView):
    """PATCH /api/users/vendors/{id}/verify/ — Admin: verify a vendor."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        profile = _get_vendor_profile(pk)
        if not profile:
            return Response({'error': 'Vendor profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        profile.verification_status = VendorProfile.VerificationStatus.VERIFIED
        profile.save()
        return Response({'message': f'{profile.business_name} has been verified.'})


class VendorRejectView(APIView):
    """PATCH /api/users/vendors/{id}/reject/ — Admin: reject a vendor."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        profile = _get_vendor_profile(pk)
        if not profile:
            return Response({'error': 'Vendor profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        profile.verification_status = VendorProfile.VerificationStatus.REJECTED
        profile.save()
        return Response({'message': f'{profile.business_name} has been rejected.'})


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_user(pk):
    try:
        return User.objects.get(pk=pk)
    except User.DoesNotExist:
        return None


def _get_vendor_profile(pk):
    try:
        return VendorProfile.objects.get(pk=pk)
    except VendorProfile.DoesNotExist:
        return None
