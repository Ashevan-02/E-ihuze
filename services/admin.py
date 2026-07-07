from django.contrib import admin
from .models import Service, ServiceImage, ServiceAvailability, ServiceAnalytics


class ServiceImageInline(admin.TabularInline):
    model = ServiceImage
    extra = 1


class ServiceAvailabilityInline(admin.TabularInline):
    model = ServiceAvailability
    extra = 0


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ['name', 'vendor', 'category', 'price', 'location', 'is_available', 'created_at']
    list_filter = ['category', 'is_available']
    search_fields = ['name', 'vendor__business_name', 'location']
    inlines = [ServiceImageInline, ServiceAvailabilityInline]


@admin.register(ServiceImage)
class ServiceImageAdmin(admin.ModelAdmin):
    list_display = ['service', 'is_cover', 'created_at']


@admin.register(ServiceAvailability)
class ServiceAvailabilityAdmin(admin.ModelAdmin):
    list_display = ['service', 'date', 'note']
