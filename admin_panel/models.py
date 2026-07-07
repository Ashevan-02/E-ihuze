from django.db import models
from accounts.models import User


class SystemActivity(models.Model):
    """Tracks recent system-wide activity for the admin dashboard."""

    class ActivityType(models.TextChoices):
        USER_REGISTERED = 'USER_REGISTERED', 'New User Registered'
        VENDOR_VERIFIED = 'VENDOR_VERIFIED', 'Freelancer Verified'
        PAYOUT_PROCESSED = 'PAYOUT_PROCESSED', 'Payout Processed'
        SERVICE_ADDED = 'SERVICE_ADDED', 'New Service Added'
        DISPUTE_RAISED = 'DISPUTE_RAISED', 'Dispute Raised'
        DISPUTE_RESOLVED = 'DISPUTE_RESOLVED', 'Dispute Resolved'
        BOOKING_CREATED = 'BOOKING_CREATED', 'Booking Created'
        SYSTEM_BACKUP = 'SYSTEM_BACKUP', 'System Backup'

    activity_type = models.CharField(max_length=20, choices=ActivityType.choices)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    triggered_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'system_activities'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.activity_type} - {self.title}"


class Subscription(models.Model):
    """Vendor subscription plans."""

    class Plan(models.TextChoices):
        FREE = 'FREE', 'Free'
        BASIC = 'BASIC', 'Basic'
        PRO = 'PRO', 'Pro'
        PREMIUM = 'PREMIUM', 'Premium'

    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        EXPIRED = 'EXPIRED', 'Expired'
        CANCELLED = 'CANCELLED', 'Cancelled'

    vendor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subscriptions')
    plan = models.CharField(max_length=10, choices=Plan.choices, default=Plan.FREE)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    start_date = models.DateField()
    end_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'subscriptions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.vendor.email} - {self.plan}"


class CouponPromotion(models.Model):
    """Coupons and promotions for the platform."""

    class DiscountType(models.TextChoices):
        PERCENTAGE = 'PERCENTAGE', 'Percentage'
        FIXED = 'FIXED', 'Fixed Amount'

    code = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    discount_type = models.CharField(max_length=10, choices=DiscountType.choices)
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)
    usage_count = models.PositiveIntegerField(default=0)
    max_usage = models.PositiveIntegerField(null=True, blank=True)
    valid_from = models.DateField()
    valid_until = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'coupon_promotions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.code} ({self.discount_value})"
