from django.db import models
from accounts.models import User


class ClientProfile(models.Model):
    """Extended profile for users with the CLIENT role."""

    class CommunicationMethod(models.TextChoices):
        EMAIL = 'EMAIL', 'Email'
        PHONE = 'PHONE', 'Phone'
        WHATSAPP = 'WHATSAPP', 'WhatsApp'

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='client_profile')
    full_name = models.CharField(max_length=200, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    profile_picture = models.ImageField(upload_to='profiles/clients/', blank=True, null=True)
    address = models.TextField(blank=True)
    preferred_communication_method = models.CharField(
        max_length=10,
        choices=CommunicationMethod.choices,
        default=CommunicationMethod.EMAIL,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'client_profiles'

    def __str__(self):
        return f"ClientProfile({self.user.email})"


class VendorProfile(models.Model):
    """Extended profile for users with the VENDOR role."""

    class BusinessCategory(models.TextChoices):
        PHOTOGRAPHY = 'PHOTOGRAPHY', 'Photography'
        CATERING = 'CATERING', 'Catering'
        MC = 'MC', 'MC'
        DECORATION = 'DECORATION', 'Decoration'
        VENUE = 'VENUE', 'Venue'
        MAKEUP = 'MAKEUP', 'Makeup'
        MUSIC = 'MUSIC', 'Music'
        TRANSPORT = 'TRANSPORT', 'Transport'
        BRIDAL_WEAR = 'BRIDAL_WEAR', 'Bridal Wear'
        WEDDING_PLANNER = 'WEDDING_PLANNER', 'Wedding Planner'
        OTHER = 'OTHER', 'Other'

    class VerificationStatus(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        VERIFIED = 'VERIFIED', 'Verified'
        REJECTED = 'REJECTED', 'Rejected'

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='vendor_profile')
    business_name = models.CharField(max_length=200)
    business_category = models.CharField(max_length=20, choices=BusinessCategory.choices)
    owner_name = models.CharField(max_length=200, blank=True)
    contact_information = models.TextField(blank=True)
    business_description = models.TextField(blank=True)
    location = models.CharField(max_length=200, blank=True)
    portfolio = models.TextField(blank=True, help_text='Store portfolio links or image URLs, one per line')
    verification_status = models.CharField(
        max_length=10,
        choices=VerificationStatus.choices,
        default=VerificationStatus.VERIFIED,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'vendor_profiles'

    def __str__(self):
        return f"VendorProfile({self.business_name})"
