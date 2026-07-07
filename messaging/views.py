from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdminUserRole
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer, SendMessageSerializer, AdminConversationSerializer


class ConversationListView(APIView):
    """GET /api/messages/ — List all conversations with optional search."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == 'CLIENT':
            conversations = Conversation.objects.filter(client=request.user)
        else:
            conversations = Conversation.objects.filter(vendor=request.user)

        # Search conversations by other party name or email
        search = request.query_params.get('search', '').strip()
        if search:
            if request.user.role == 'CLIENT':
                conversations = conversations.filter(
                    Q(vendor__first_name__icontains=search) |
                    Q(vendor__last_name__icontains=search) |
                    Q(vendor__email__icontains=search)
                )
            else:
                conversations = conversations.filter(
                    Q(client__first_name__icontains=search) |
                    Q(client__last_name__icontains=search) |
                    Q(client__email__icontains=search)
                )

        serializer = ConversationSerializer(conversations, many=True, context={'request': request})
        return Response(serializer.data)


class ConversationDetailView(APIView):
    """GET /api/messages/{id}/ — Get all messages in a conversation."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            conversation = Conversation.objects.get(pk=pk)
        except Conversation.DoesNotExist:
            return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        if request.user not in [conversation.client, conversation.vendor]:
            return Response({'error': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        # Mark messages as read
        conversation.messages.filter(is_read=False).exclude(sender=request.user).update(is_read=True)

        messages = conversation.messages.all()
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)


class SendMessageView(APIView):
    """POST /api/messages/send/ — Start or continue a conversation."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SendMessageSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        content = serializer.validated_data['content']

        if request.user.role == 'CLIENT':
            vendor_id = serializer.validated_data.get('vendor_id')
            if not vendor_id:
                return Response({'error': 'vendor_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
            try:
                vendor = User.objects.get(pk=vendor_id, role='VENDOR')
            except User.DoesNotExist:
                return Response({'error': 'Vendor not found.'}, status=status.HTTP_404_NOT_FOUND)
            conversation, _ = Conversation.objects.get_or_create(client=request.user, vendor=vendor)
        else:
            conversation_id = request.data.get('conversation_id')
            try:
                conversation = Conversation.objects.get(pk=conversation_id, vendor=request.user)
            except Conversation.DoesNotExist:
                return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            content=content,
        )
        conversation.save()

        # Create notification for recipient
        recipient = conversation.vendor if request.user == conversation.client else conversation.client
        from notifications.models import Notification
        Notification.objects.create(
            user=recipient,
            title='New Message',
            message=f'{request.user.get_full_name()} sent you a message.',
            notification_type='MESSAGE',
        )

        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)


class UnreadCountView(APIView):
    """GET /api/messages/unread-count/ — Total unread messages."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == 'CLIENT':
            conversations = Conversation.objects.filter(client=request.user)
        else:
            conversations = Conversation.objects.filter(vendor=request.user)

        count = Message.objects.filter(
            conversation__in=conversations,
            is_read=False,
        ).exclude(sender=request.user).count()
        return Response({'unread_count': count})


class AdminConversationListView(APIView):
    """GET /api/messages/admin/ — Admin oversight: all conversations across the platform."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        conversations = Conversation.objects.select_related('client', 'vendor').all()

        search = request.query_params.get('search', '').strip()
        if search:
            conversations = conversations.filter(
                Q(client__first_name__icontains=search) |
                Q(client__last_name__icontains=search) |
                Q(client__email__icontains=search) |
                Q(vendor__first_name__icontains=search) |
                Q(vendor__last_name__icontains=search) |
                Q(vendor__email__icontains=search)
            )

        serializer = AdminConversationSerializer(conversations, many=True)
        return Response(serializer.data)


class AdminConversationDetailView(APIView):
    """GET /api/messages/admin/{id}/ — Admin read-only view of a conversation's messages.

    Does NOT mark messages as read — the admin is an observer, not a participant.
    """
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request, pk):
        try:
            conversation = Conversation.objects.select_related('client', 'vendor').get(pk=pk)
        except Conversation.DoesNotExist:
            return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

        messages = conversation.messages.all()
        return Response({
            'client_name': conversation.client.get_full_name(),
            'vendor_name': conversation.vendor.get_full_name(),
            'messages': MessageSerializer(messages, many=True).data,
        })
