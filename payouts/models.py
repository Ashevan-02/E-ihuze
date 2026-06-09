from django.db import models
from accounts.models import User


class Earning(models.Model):
    """Tracks earnings for a vendor per completed booking."""
    vendor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='earnings')
    booking = models.OneToOneField('bookings.Booking', on_delete=models.CASCADE, related_name='earning')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'earnings'
        ordering = ['-created_at']

    def __str__(self):
        return f"Earning of {self.amount} for {self.vendor.email}"


class WithdrawalRequest(models.Model):
    """A vendor request to withdraw their earnings."""

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    vendor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='withdrawals')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    payment_method = models.CharField(max_length=100, blank=True, help_text='e.g. MTN Mobile Money, Bank Transfer')
    payment_details = models.TextField(help_text='Mobile money number or bank details')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'withdrawal_requests'
        ordering = ['-created_at']

    def __str__(self):
        return f"Withdrawal {self.amount} by {self.vendor.email} [{self.status}]"
