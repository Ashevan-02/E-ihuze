from rest_framework import serializers
from services.serializers import ServiceCardSerializer
from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    service_detail = ServiceCardSerializer(source='service', read_only=True)

    class Meta:
        model = Favorite
        fields = ['id', 'service', 'service_detail', 'created_at']
        read_only_fields = ['created_at']

    def validate(self, data):
        request = self.context['request']
        if Favorite.objects.filter(client=request.user, service=data['service']).exists():
            raise serializers.ValidationError('This service is already in your favorites.')
        return data

    def create(self, validated_data):
        validated_data['client'] = self.context['request'].user
        return super().create(validated_data)
