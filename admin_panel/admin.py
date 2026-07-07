from django.contrib import admin
from .models import CouponPromotion, Subscription, SystemActivity


@admin.register(SystemActivity)
class SystemActivityAdmin(admin.ModelAdmin):
    list_display = ['activity_type', 'title', 'triggered_by', 'created_at']
    list_filter = ['activity_type']


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['vendor', 'plan', 'status', 'amount', 'start_date', 'end_date']
    list_filter = ['plan', 'status']


@admin.register(CouponPromotion)
class CouponPromotionAdmin(admin.ModelAdmin):
    list_display = ['code', 'discount_type', 'discount_value', 'is_active', 'usage_count', 'valid_until']
    list_filter = ['is_active', 'discount_type']
