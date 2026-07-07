from rest_framework import serializers
from .models import Dispute


class DisputeSerializer(serializers.ModelSerializer):
    raised_by_name = serializers.CharField(source='raised_by.get_full_name', read_only=True)
    raised_by_email = serializers.EmailField(source='raised_by.email', read_only=True)
    booking_service = serializers.CharField(source='booking.service.name', read_only=True)
    resolved_by_name = serializers.CharField(source='resolved_by.get_full_name', read_only=True)

    class Meta:
        model = Dispute
        fields = [
            'id', 'raised_by_name', 'raised_by_email', 'booking', 'booking_service',
            'dispute_type', 'description', 'status', 'resolved_by_name',
            'resolution_note', 'created_at', 'updated_at',
        ]
        read_only_fields = ['status', 'resolved_by_name', 'resolution_note', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['raised_by'] = self.context['request'].user
        return super().create(validated_data)
