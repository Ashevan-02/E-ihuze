from rest_framework import serializers
from .models import Service, ServiceImage, ServiceAvailability


class ServiceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceImage
        fields = ['id', 'image', 'is_cover', 'created_at']


class ServiceAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceAvailability
        fields = ['id', 'date', 'note']


class ServiceSerializer(serializers.ModelSerializer):
    """Full service detail — used for viewing."""
    images = ServiceImageSerializer(many=True, read_only=True)
    unavailable_dates = ServiceAvailabilitySerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)
    vendor_name = serializers.CharField(source='vendor.business_name', read_only=True)
    vendor_id = serializers.IntegerField(source='vendor.id', read_only=True)

    class Meta:
        model = Service
        fields = [
            'id', 'vendor_id', 'vendor_name', 'name', 'category', 'description',
            'location', 'price', 'price_description', 'is_available',
            'images', 'unavailable_dates', 'average_rating', 'review_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


class ServiceWriteSerializer(serializers.ModelSerializer):
    """Used by vendors to create or update a service."""
    class Meta:
        model = Service
        fields = ['name', 'category', 'description', 'location', 'price', 'price_description', 'min_guests', 'max_guests', 'is_available']


class ServiceCardSerializer(serializers.ModelSerializer):
    """Lightweight serializer for service cards on home/browse/vendor dashboard."""
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)
    vendor_name = serializers.CharField(source='vendor.business_name', read_only=True)
    cover_image = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'id', 'vendor_name', 'name', 'category', 'location',
            'price', 'price_description', 'average_rating', 'review_count', 'cover_image',
        ]

    def get_cover_image(self, obj):
        cover = obj.images.filter(is_cover=True).first() or obj.images.first()
        if cover:
            request = self.context.get('request')
            return request.build_absolute_uri(cover.image.url) if request else cover.image.url
        return None
