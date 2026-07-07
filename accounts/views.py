import uuid
from datetime import timedelta

from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import EmailVerification, PasswordReset, User
from .permissions import IsAdminUserRole
from .serializers import (
    ClientRegistrationSerializer,
    EmailVerifySerializer,
    LoginSerializer,
    LogoutSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    ResendVerificationSerializer,
    UserListSerializer,
    UserProfileSerializer,
    VendorRegistrationSerializer,
)

# Token expiry durations
PASSWORD_RESET_EXPIRY_HOURS = 1
EMAIL_VERIFICATION_EXPIRY_HOURS = 24


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------

class ClientRegisterView(generics.CreateAPIView):
    """POST /api/auth/register/client/ — Register a new client account."""
    serializer_class = ClientRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            _create_email_verification(user)
            try:
                from admin_panel.models import SystemActivity
                SystemActivity.objects.create(
                    activity_type=SystemActivity.ActivityType.USER_REGISTERED,
                    title='New Client Registered',
                    description=f"Client {user.email} signed up successfully.",
                    triggered_by=user
                )
            except Exception as e:
                print("Error logging activity:", e)
            return Response(
                {
                    'message': 'Client account created. Please verify your email.',
                    'user': {
                        'id': user.id,
                        'email': user.email,
                        'username': user.username,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'role': user.role,
                    }
                },
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VendorRegisterView(generics.CreateAPIView):
    """POST /api/auth/register/vendor/ — Register a new vendor account."""
    serializer_class = VendorRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            _create_email_verification(user)
            try:
                from admin_panel.models import SystemActivity
                SystemActivity.objects.create(
                    activity_type=SystemActivity.ActivityType.USER_REGISTERED,
                    title='New Vendor Registered',
                    description=f"Vendor {user.email} signed up successfully.",
                    triggered_by=user
                )
            except Exception as e:
                print("Error logging activity:", e)
            return Response(
                {
                    'message': 'Vendor account created. Please verify your email.',
                    'user': {
                        'id': user.id,
                        'email': user.email,
                        'username': user.username,
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'role': user.role,
                    }
                },
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Login / Logout
# ---------------------------------------------------------------------------

class LoginView(APIView):
    """POST /api/auth/login/ — Login with email and password."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            return Response(serializer.validated_data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """POST /api/auth/logout/ — Blacklist the refresh token to log out."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Email Verification
# ---------------------------------------------------------------------------

class EmailVerifyView(APIView):
    """POST /api/auth/email/verify/ — Verify email using a token."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EmailVerifySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Email verified successfully.'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ResendVerificationView(APIView):
    """POST /api/auth/email/resend/ — Resend a new email verification token."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.user
            # Invalidate old tokens before creating a new one
            EmailVerification.objects.filter(user=user, is_verified=False).delete()
            _create_email_verification(user)
            return Response(
                {'message': 'Verification email resent. Check your inbox.'},
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Password Reset
# ---------------------------------------------------------------------------

class PasswordResetRequestView(APIView):
    """POST /api/auth/password-reset/request/ — Request a password reset token."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            user = User.objects.get(email=email)
            # Invalidate any existing unused tokens
            PasswordReset.objects.filter(user=user, is_used=False).delete()
            PasswordReset.objects.create(
                user=user,
                token=uuid.uuid4(),
                expires_at=timezone.now() + timedelta(hours=PASSWORD_RESET_EXPIRY_HOURS),
            )
            # In production: send token via email. For now, we return it directly for testing.
            reset = PasswordReset.objects.filter(user=user, is_used=False).latest('created_at')
            return Response(
                {
                    'message': 'Password reset token generated.',
                    'token': str(reset.token),  # Remove this in production; send via email instead
                },
                status=status.HTTP_200_OK
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """POST /api/auth/password-reset/confirm/ — Confirm reset using token and new password."""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'message': 'Password reset successful.'}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# User Profile
# ---------------------------------------------------------------------------

class MeView(APIView):
    """GET /api/auth/me/ — Return the currently logged-in user's profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Admin: User Management
# ---------------------------------------------------------------------------

class UserListView(APIView):
    """GET /api/auth/users/ — Admin: list all users."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        serializer = UserListSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ActivateUserView(APIView):
    """PATCH /api/auth/users/<id>/activate/ — Admin: activate a user account."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        user = _get_user_or_404(pk)
        if user is None:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        if user.is_active:
            return Response({'message': 'User is already active.'}, status=status.HTTP_200_OK)
        user.is_active = True
        user.save()
        return Response({'message': f'{user.email} has been activated.'}, status=status.HTTP_200_OK)


class DeactivateUserView(APIView):
    """PATCH /api/auth/users/<id>/deactivate/ — Admin: deactivate a user account."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        user = _get_user_or_404(pk)
        if user is None:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        if not user.is_active:
            return Response({'message': 'User is already deactivated.'}, status=status.HTTP_200_OK)
        user.is_active = False
        user.save()
        return Response({'message': f'{user.email} has been deactivated.'}, status=status.HTTP_200_OK)


# ---------------------------------------------------------------------------
# Private helpers
# ---------------------------------------------------------------------------

def _create_email_verification(user):
    """Create a fresh email verification token for a user."""
    EmailVerification.objects.create(
        user=user,
        token=uuid.uuid4(),
        expires_at=timezone.now() + timedelta(hours=EMAIL_VERIFICATION_EXPIRY_HOURS),
    )


def _get_user_or_404(pk):
    """Return a User by pk or None if not found."""
    try:
        return User.objects.get(pk=pk)
    except User.DoesNotExist:
        return None
