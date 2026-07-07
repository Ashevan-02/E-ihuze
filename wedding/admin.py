from django.contrib import admin
from .models import CartItem, WeddingPlan


@admin.register(WeddingPlan)
class WeddingPlanAdmin(admin.ModelAdmin):
    list_display = ['client', 'wedding_date', 'guest_count', 'location', 'budget_min', 'budget_max', 'created_at']
    search_fields = ['client__email', 'location']
    list_filter = ['service_type', 'venue_type']


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ['client', 'service', 'added_at']
    search_fields = ['client__email', 'service__name']
