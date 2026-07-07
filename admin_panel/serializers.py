from rest_framework import serializers
from .models import CouponPromotion, Subscription, SystemActivity


class SystemActivitySerializer(serializers.ModelSerializer):
    triggered_by_name = serializers.CharField(source='triggered_by.get_full_name', read_only=True)

    class Meta:
        model = SystemActivity
        fields = ['id', 'activity_type', 'title', 'description', 'triggered_by_name', 'created_at']
        read_only_fields = fields


class SubscriptionSerializer(serializers.ModelSerializer):
    vendor_email = serializers.EmailField(source='vendor.email', read_only=True)
    vendor_name = serializers.CharField(source='vendor.get_full_name', read_only=True)

    class Meta:
        model = Subscription
        fields = ['id', 'vendor_email', 'vendor_name', 'plan', 'status', 'amount', 'start_date', 'end_date', 'created_at']
        read_only_fields = ['created_at']


class CouponPromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CouponPromotion
        fields = [
            'id', 'code', 'description', 'discount_type', 'discount_value',
            'is_active', 'usage_count', 'max_usage', 'valid_from', 'valid_until', 'created_at',
        ]
        read_only_fields = ['usage_count', 'created_at']
