from django.contrib import admin
from .models import ClientProfile, VendorProfile


@admin.register(ClientProfile)
class ClientProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'full_name', 'phone', 'preferred_communication_method', 'created_at']
    search_fields = ['user__email', 'full_name', 'phone']
    list_filter = ['preferred_communication_method']


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'business_name', 'business_category', 'verification_status', 'location', 'created_at']
    search_fields = ['business_name', 'user__email', 'location']
    list_filter = ['business_category', 'verification_status']
