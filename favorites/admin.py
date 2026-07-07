from django.contrib import admin
from .models import Favorite


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ['client', 'service', 'created_at']
    search_fields = ['client__email', 'service__name']
