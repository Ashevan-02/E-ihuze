from django.urls import path
from .views import (
    ConversationListView, ConversationDetailView, SendMessageView, UnreadCountView,
    AdminConversationListView, AdminConversationDetailView,
)

urlpatterns = [
    path('', ConversationListView.as_view(), name='conversation-list'),
    path('send/', SendMessageView.as_view(), name='send-message'),
    path('unread-count/', UnreadCountView.as_view(), name='unread-count'),
    path('admin/', AdminConversationListView.as_view(), name='admin-conversation-list'),
    path('admin/<int:pk>/', AdminConversationDetailView.as_view(), name='admin-conversation-detail'),
    path('<int:pk>/', ConversationDetailView.as_view(), name='conversation-detail'),
]
