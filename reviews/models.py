from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from accounts.models import User
from services.models import Service


class Review(models.Model):
    """A review and rating left by a client on a service."""
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='reviews')
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reviews'
        # One review per client per service
        unique_together = ['service', 'client']
        ordering = ['-created_at']

    def __str__(self):
        return f"Review by {self.client.email} on {self.service.name} ({self.rating}★)"
