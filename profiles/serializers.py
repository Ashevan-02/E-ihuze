from rest_framework import serializers
from accounts.models import User
from .models import ClientProfile, VendorProfile


# ---------------------------------------------------------------------------
# User Serializers
# ---------------------------------------------------------------------------

class UserListSerializer(serializers.ModelSerializer):
    """Used by admin to list all users."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'full_name', 'role', 'is_active', 'is_email_verified', 'date_joined']

    def get_full_name(self, obj):
        return obj.get_full_name()


class UserDetailSerializer(serializers.ModelSerializer):
    """Full detail of a single user."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'phone_number', 'role', 'is_active', 'is_email_verified', 'date_joined', 'updated_at',
        ]
        read_only_fields = ['id', 'email', 'role', 'date_joined', 'updated_at']

    def get_full_name(self, obj):
        return obj.get_full_name()


class UserUpdateSerializer(serializers.ModelSerializer):
    """Allows users to update their own basic info."""

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'username', 'phone_number']

    def validate_username(self, value):
        user = self.context['request'].user
        if User.objects.filter(username=value).exclude(pk=user.pk).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value


# ---------------------------------------------------------------------------
# Client Profile Serializer
# ---------------------------------------------------------------------------

class ClientProfileSerializer(serializers.ModelSerializer):
    """Serializer for viewing and updating a client profile."""
    # Read-only user info embedded in the profile response
    id = serializers.IntegerField(source='user.id', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True)

    class Meta:
        model = ClientProfile
        fields = [
            'id', 'email', 'first_name', 'last_name', 'phone_number', 'role',
            'full_name', 'phone', 'profile_picture', 'address',
            'preferred_communication_method', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


# ---------------------------------------------------------------------------
# Vendor Profile Serializer
# ---------------------------------------------------------------------------

class VendorProfileSerializer(serializers.ModelSerializer):
    """Serializer for viewing and updating a vendor profile."""
    id = serializers.IntegerField(source='user.id', read_only=True)
    vendor_profile_id = serializers.IntegerField(source='id', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    phone_number = serializers.CharField(source='user.phone_number', read_only=True)
    role = serializers.CharField(source='user.role', read_only=True)

    class Meta:
        model = VendorProfile
        fields = [
            'id', 'vendor_profile_id', 'email', 'first_name', 'last_name', 'phone_number', 'role',
            'business_name', 'business_category', 'owner_name', 'contact_information',
            'business_description', 'location', 'portfolio', 'verification_status',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['verification_status', 'created_at', 'updated_at']
