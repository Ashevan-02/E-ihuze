from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailVerification, PasswordReset, User


# ---------------------------------------------------------------------------
# Registration
# ---------------------------------------------------------------------------

class ClientRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for registering a new CLIENT user."""
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'phone_number', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({'email': 'A user with this email already exists.'})
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({'username': 'This username is already taken.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        return User.objects.create_user(role=User.Role.CLIENT, **validated_data)


class VendorRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for registering a new VENDOR user."""
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'phone_number', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({'email': 'A user with this email already exists.'})
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({'username': 'This username is already taken.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        return User.objects.create_user(role=User.Role.VENDOR, **validated_data)


# ---------------------------------------------------------------------------
# Login
# ---------------------------------------------------------------------------

class LoginSerializer(serializers.Serializer):
    """Validates email/password and returns JWT tokens + user info."""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        user = authenticate(request=self.context.get('request'), username=email, password=password)

        if not user:
            raise serializers.ValidationError('Invalid email or password.')

        if not user.is_active:
            raise serializers.ValidationError('Your account has been deactivated. Contact support.')

        refresh = RefreshToken.for_user(user)

        return {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'email': user.email,
                'full_name': user.get_full_name(),
                'role': user.role,
                'is_active': user.is_active,
                'is_email_verified': user.is_email_verified,
            }
        }


# ---------------------------------------------------------------------------
# Logout
# ---------------------------------------------------------------------------

class LogoutSerializer(serializers.Serializer):
    """Accepts a refresh token and blacklists it."""
    refresh = serializers.CharField()

    def validate(self, data):
        self.token = data['refresh']
        return data

    def save(self):
        try:
            token = RefreshToken(self.token)
            token.blacklist()
        except Exception:
            raise serializers.ValidationError('Token is invalid or already blacklisted.')


# ---------------------------------------------------------------------------
# Password Reset
# ---------------------------------------------------------------------------

class PasswordResetRequestSerializer(serializers.Serializer):
    """Accepts an email and creates a password reset token."""
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            # Return generic message to avoid user enumeration
            raise serializers.ValidationError('If this email exists, a reset link will be sent.')
        return value


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Accepts a token and new password, then resets the password."""
    token = serializers.UUIDField()
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, data):
        try:
            reset = PasswordReset.objects.get(token=data['token'], is_used=False)
        except PasswordReset.DoesNotExist:
            raise serializers.ValidationError('Invalid or already used reset token.')

        if reset.expires_at < timezone.now():
            raise serializers.ValidationError('This reset token has expired.')

        self.reset_instance = reset
        return data

    def save(self):
        reset = self.reset_instance
        reset.user.set_password(self.validated_data['new_password'])
        reset.user.save()
        reset.is_used = True
        reset.save()


# ---------------------------------------------------------------------------
# Email Verification
# ---------------------------------------------------------------------------

class EmailVerifySerializer(serializers.Serializer):
    """Accepts a verification token and marks the user as verified."""
    token = serializers.UUIDField()

    def validate(self, data):
        try:
            verification = EmailVerification.objects.get(token=data['token'], is_verified=False)
        except EmailVerification.DoesNotExist:
            raise serializers.ValidationError('Invalid or already used verification token.')

        if verification.expires_at < timezone.now():
            raise serializers.ValidationError('This verification token has expired.')

        self.verification_instance = verification
        return data

    def save(self):
        verification = self.verification_instance
        verification.user.is_email_verified = True
        verification.user.save()
        verification.is_verified = True
        verification.save()


class ResendVerificationSerializer(serializers.Serializer):
    """Accepts an email and triggers a new verification token."""
    email = serializers.EmailField()

    def validate_email(self, value):
        try:
            self.user = User.objects.get(email=value)
        except User.DoesNotExist:
            raise serializers.ValidationError('No account found with this email.')

        if self.user.is_email_verified:
            raise serializers.ValidationError('This email is already verified.')

        return value


# ---------------------------------------------------------------------------
# User Profile & Management
# ---------------------------------------------------------------------------

class UserProfileSerializer(serializers.ModelSerializer):
    """Read-only serializer for the current logged-in user's profile."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'full_name', 'phone_number', 'role', 'is_email_verified',
            'is_active', 'date_joined', 'updated_at',
        ]
        read_only_fields = fields

    def get_full_name(self, obj):
        return obj.get_full_name()


class UserListSerializer(serializers.ModelSerializer):
    """Serializer for admin listing all users."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'full_name', 'role', 'is_active', 'is_email_verified', 'date_joined']

    def get_full_name(self, obj):
        return obj.get_full_name()
