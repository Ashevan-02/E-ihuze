from django.db import models
from accounts.models import User
from bookings.models import Booking


class Dispute(models.Model):
    class Status(models.TextChoices):
        OPEN = 'OPEN', 'Open'
        IN_REVIEW = 'IN_REVIEW', 'In Review'
        RESOLVED = 'RESOLVED', 'Resolved'

    class DisputeType(models.TextChoices):
        PAYMENT = 'PAYMENT', 'Payment'
        SERVICE = 'SERVICE', 'Service Quality'
        CANCELLATION = 'CANCELLATION', 'Cancellation'
        OTHER = 'OTHER', 'Other'

    raised_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='disputes_raised')
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='disputes')
    dispute_type = models.CharField(max_length=15, choices=DisputeType.choices, default=DisputeType.OTHER)
    description = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.OPEN)
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='disputes_resolved')
    resolution_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'disputes'
        ordering = ['-created_at']

    def __str__(self):
        return f"Dispute by {self.raised_by.email} [{self.status}]"
