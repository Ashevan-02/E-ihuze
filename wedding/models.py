from django.db import models
from accounts.models import User
from services.models import Service


class WeddingPlan(models.Model):
    """A wedding plan created by a client using the 'Plan a Wedding' form."""
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wedding_plans')
    wedding_date = models.DateField()
    budget_min = models.DecimalField(max_digits=12, decimal_places=2)
    budget_max = models.DecimalField(max_digits=12, decimal_places=2)
    guest_count = models.PositiveIntegerField()
    location = models.CharField(max_length=200)
    service_type = models.CharField(max_length=100, blank=True, help_text='e.g. All Wedding Services, Photography')
    venue_type = models.CharField(max_length=100, blank=True, help_text='e.g. Indoor, Outdoor, Garden')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'wedding_plans'
        ordering = ['-created_at']

    def __str__(self):
        return f"WeddingPlan by {self.client.email} on {self.wedding_date}"


class CartItem(models.Model):
    """A service shortlisted by a client before booking (cart/wishlist before checkout)."""
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='cart_items')
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='in_carts')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'cart_items'
        unique_together = ['client', 'service']
        ordering = ['-added_at']

    def __str__(self):
        return f"Cart: {self.client.email} → {self.service.name}"
