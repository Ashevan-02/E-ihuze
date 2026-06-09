from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['client', 'service', 'event_date', 'status', 'total_price', 'created_at']
    list_filter = ['status']
    search_fields = ['client__email', 'service__name']
