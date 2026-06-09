from django.contrib import admin
from .models import Dispute


@admin.register(Dispute)
class DisputeAdmin(admin.ModelAdmin):
    list_display = ['raised_by', 'booking', 'dispute_type', 'status', 'created_at']
    list_filter = ['status', 'dispute_type']
    search_fields = ['raised_by__email']
