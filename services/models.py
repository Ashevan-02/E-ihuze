from django.db import models
from django.utils import timezone
from profiles.models import VendorProfile


class Service(models.Model):
    """A service listing created by a vendor."""

    class Category(models.TextChoices):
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

    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE, related_name='services')
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices)
    description = models.TextField(blank=True)
    location = models.CharField(max_length=200, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    price_description = models.CharField(max_length=100, blank=True, help_text='e.g. per plate, per day')
    min_guests = models.PositiveIntegerField(null=True, blank=True, help_text='Minimum guest capacity')
    max_guests = models.PositiveIntegerField(null=True, blank=True, help_text='Maximum guest capacity')
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'services'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} by {self.vendor.business_name}"

    @property
    def average_rating(self):
        reviews = self.reviews.all()
        if not reviews.exists():
            return 0.0
        return round(sum(r.rating for r in reviews) / reviews.count(), 1)

    @property
    def review_count(self):
        return self.reviews.count()

    def record_view(self):
        ServiceAnalytics.objects.create(service=self, event='VIEW')

    def record_inquiry(self):
        ServiceAnalytics.objects.create(service=self, event='INQUIRY')


class ServiceImage(models.Model):
    """Images attached to a service listing."""
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='services/images/')
    is_cover = models.BooleanField(default=False, help_text='Main display image for the service card')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'service_images'

    def __str__(self):
        return f"Image for {self.service.name}"


class ServiceAvailability(models.Model):
    """Blocked/unavailable dates for a service set by the vendor."""
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='unavailable_dates')
    date = models.DateField()
    note = models.CharField(max_length=200, blank=True)

    class Meta:
        db_table = 'service_availability'
        unique_together = ['service', 'date']

    def __str__(self):
        return f"{self.service.name} unavailable on {self.date}"


class ServiceAnalytics(models.Model):
    """Tracks views and inquiries per service for performance overview."""

    class Event(models.TextChoices):
        VIEW = 'VIEW', 'View'
        INQUIRY = 'INQUIRY', 'Inquiry'

    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='analytics')
    event = models.CharField(max_length=10, choices=Event.choices)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'service_analytics'

    def __str__(self):
        return f"{self.event} on {self.service.name}"
