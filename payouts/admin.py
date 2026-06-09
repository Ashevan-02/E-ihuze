from django.contrib import admin
from .models import Earning, WithdrawalRequest


@admin.register(Earning)
class EarningAdmin(admin.ModelAdmin):
    list_display = ['vendor', 'amount', 'booking', 'created_at']
    search_fields = ['vendor__email']


@admin.register(WithdrawalRequest)
class WithdrawalRequestAdmin(admin.ModelAdmin):
    list_display = ['vendor', 'amount', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['vendor__email']
