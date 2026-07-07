from rest_framework import serializers
from services.serializers import ServiceCardSerializer
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    service_detail = ServiceCardSerializer(source='service', read_only=True)
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    client_email = serializers.EmailField(source='client.email', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'service', 'service_detail', 'client_name', 'client_email',
            'event_date', 'event_location', 'notes',
            'status', 'total_price', 'created_at', 'updated_at',
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['client'] = self.context['request'].user
        if 'total_price' not in validated_data:
            validated_data['total_price'] = validated_data['service'].price
        return super().create(validated_data)


class VendorBookingSerializer(serializers.ModelSerializer):
    """Booking view for vendors — includes client info."""
    service_name = serializers.CharField(source='service.name', read_only=True)
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    client_email = serializers.EmailField(source='client.email', read_only=True)
    client_phone = serializers.CharField(source='client.phone_number', read_only=True)
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id', 'service_name', 'cover_image', 'client_name', 'client_email', 'client_phone',
            'event_date', 'event_location', 'notes',
            'status', 'total_price', 'created_at',
        ]
        read_only_fields = fields

    def get_cover_image(self, obj):
        cover = obj.service.images.filter(is_cover=True).first() or obj.service.images.first()
        if cover:
            request = self.context.get('request')
            return request.build_absolute_uri(cover.image.url) if request else cover.image.url
        return None
