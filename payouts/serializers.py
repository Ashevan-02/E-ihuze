from rest_framework import serializers
from .models import Earning, WithdrawalRequest


class EarningSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='booking.service.name', read_only=True)
    client_name = serializers.CharField(source='booking.client.get_full_name', read_only=True)
    booking_id = serializers.CharField(source='booking.id', read_only=True)
    event_date = serializers.DateField(source='booking.event_date', read_only=True)
    status = serializers.SerializerMethodField()

    class Meta:
        model = Earning
        fields = ['id', 'service_name', 'client_name', 'booking_id', 'event_date', 'amount', 'status', 'created_at']
        read_only_fields = fields

    def get_status(self, obj):
        return 'Completed'


class WithdrawalRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalRequest
        fields = ['id', 'amount', 'status', 'payment_method', 'payment_details', 'created_at', 'updated_at']
        read_only_fields = ['status', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['vendor'] = self.context['request'].user
        return super().create(validated_data)
