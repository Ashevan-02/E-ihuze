from django.db import models
from accounts.models import User


class Notification(models.Model):
    """A notification sent to a user."""

    class NotificationType(models.TextChoices):
        BOOKING = 'BOOKING', 'Booking'
        MESSAGE = 'MESSAGE', 'Message'
        REVIEW = 'REVIEW', 'Review'
        SYSTEM = 'SYSTEM', 'System'
        VERIFICATION = 'VERIFICATION', 'Verification'

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=15, choices=NotificationType.choices, default=NotificationType.SYSTEM)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.user.email}: {self.title}"
