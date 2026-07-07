from rest_framework import serializers
from accounts.models import User
from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    sender_email = serializers.EmailField(source='sender.email', read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'sender_name', 'sender_email', 'content', 'is_read', 'created_at']
        read_only_fields = ['is_read', 'created_at']


class ConversationSerializer(serializers.ModelSerializer):
    """Lists conversations with last message and unread count."""
    other_party_id = serializers.SerializerMethodField()
    other_party_name = serializers.SerializerMethodField()
    other_party_email = serializers.SerializerMethodField()
    other_party_avatar = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id', 'other_party_id', 'other_party_name', 'other_party_email', 'other_party_avatar',
            'unread_count', 'last_message', 'updated_at',
        ]

    def _other_party(self, obj):
        request = self.context['request']
        return obj.vendor if request.user == obj.client else obj.client

    def get_other_party_id(self, obj):
        return self._other_party(obj).id

    def get_other_party_name(self, obj):
        return self._other_party(obj).get_full_name()

    def get_other_party_email(self, obj):
        return self._other_party(obj).email

    def get_other_party_avatar(self, obj):
        other = self._other_party(obj)
        request = self.context.get('request')
        try:
            # Try client profile picture first
            if hasattr(other, 'client_profile') and other.client_profile.profile_picture:
                return request.build_absolute_uri(other.client_profile.profile_picture.url) if request else None
        except Exception:
            pass
        return None

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return msg.content if msg else None

    def get_unread_count(self, obj):
        request = self.context['request']
        return obj.messages.filter(is_read=False).exclude(sender=request.user).count()


class AdminConversationSerializer(serializers.ModelSerializer):
    """Admin oversight list — shows both participants explicitly (admin isn't one of them)."""
    client_name = serializers.CharField(source='client.get_full_name', read_only=True)
    client_email = serializers.EmailField(source='client.email', read_only=True)
    vendor_name = serializers.CharField(source='vendor.get_full_name', read_only=True)
    vendor_email = serializers.EmailField(source='vendor.email', read_only=True)
    last_message = serializers.SerializerMethodField()
    message_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            'id', 'client_name', 'client_email', 'vendor_name', 'vendor_email',
            'last_message', 'message_count', 'updated_at',
        ]

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return msg.content if msg else None

    def get_message_count(self, obj):
        return obj.messages.count()


class SendMessageSerializer(serializers.Serializer):
    """Used to send a message in a conversation."""
    vendor_id = serializers.IntegerField(write_only=True, required=False)
    content = serializers.CharField()

    def validate_vendor_id(self, value):
        try:
            vendor = User.objects.get(pk=value, role='VENDOR')
            self.vendor = vendor
        except User.DoesNotExist:
            raise serializers.ValidationError('Vendor not found.')
        return value
