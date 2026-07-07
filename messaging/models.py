from django.db import models
from accounts.models import User


class Conversation(models.Model):
    """A conversation thread between a client and a vendor."""
    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name='client_conversations')
    vendor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='vendor_conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'conversations'
        unique_together = ['client', 'vendor']
        ordering = ['-updated_at']

    def __str__(self):
        return f"Conversation: {self.client.email} ↔ {self.vendor.email}"

    @property
    def unread_count(self):
        return self.messages.filter(is_read=False).exclude(sender=self.client).count()


class Message(models.Model):
    """A single message in a conversation."""
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'messages'
        ordering = ['created_at']

    def __str__(self):
        return f"Message from {self.sender.email}"
