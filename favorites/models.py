from django.db import models
from accounts.models import User
from services.models import Service


class Favorite(models.Model):
    """A service saved to a client's favorites/wishlist."""
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'favorites'
        unique_together = ['client', 'service']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.client.email} → {self.service.name}"
