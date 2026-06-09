from rest_framework import serializers
from services.serializers import ServiceCardSerializer
from .models import CartItem, WeddingPlan


class WeddingPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeddingPlan
        fields = [
            'id', 'wedding_date', 'budget_min', 'budget_max',
            'guest_count', 'location', 'service_type', 'venue_type',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def validate(self, data):
        if data.get('budget_min') and data.get('budget_max'):
            if data['budget_min'] > data['budget_max']:
                raise serializers.ValidationError({'budget_min': 'Minimum budget cannot exceed maximum budget.'})
        return data

    def create(self, validated_data):
        validated_data['client'] = self.context['request'].user
        return super().create(validated_data)


class CartItemSerializer(serializers.ModelSerializer):
    service_detail = ServiceCardSerializer(source='service', read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'service', 'service_detail', 'added_at']
        read_only_fields = ['added_at']

    def validate(self, data):
        request = self.context['request']
        if CartItem.objects.filter(client=request.user, service=data['service']).exists():
            raise serializers.ValidationError('This service is already in your cart.')
        return data

    def create(self, validated_data):
        validated_data['client'] = self.context['request'].user
        return super().create(validated_data)
