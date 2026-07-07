from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    client_email = serializers.EmailField(source='client.email', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'service', 'client_name', 'client_email', 'rating', 'comment', 'created_at']
        read_only_fields = ['created_at']

    def validate(self, data):
        request = self.context['request']
        service = data.get('service')
        if Review.objects.filter(service=service, client=request.user).exists():
            raise serializers.ValidationError('You have already reviewed this service.')
        return data

    def create(self, validated_data):
        validated_data['client'] = self.context['request'].user
        return super().create(validated_data)


class VendorReviewSerializer(serializers.ModelSerializer):
    """Review shape for the vendor-facing Reviews page — includes which service it's for."""
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    service_name = serializers.CharField(source='service.name', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'service_name', 'client_name', 'rating', 'comment', 'created_at']


class MyReviewSerializer(serializers.ModelSerializer):
    """Review shape for the client-facing 'My Reviews' page."""
    service_name = serializers.CharField(source='service.name', read_only=True)
    service_id = serializers.IntegerField(source='service.id', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'service_id', 'service_name', 'rating', 'comment', 'created_at']
