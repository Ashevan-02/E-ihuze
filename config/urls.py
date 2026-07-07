from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Module 1: Authentication & Authorization
    path('api/auth/', include('accounts.urls')),

    # Module 2: User Management & Profiles
    path('api/users/', include('profiles.urls')),

    # Module 3: Services
    path('api/services/', include('services.urls')),

    # Module 4: Reviews
    path('api/reviews/', include('reviews.urls')),

    # Module 5: Favorites
    path('api/favorites/', include('favorites.urls')),

    # Module 6: Bookings
    path('api/bookings/', include('bookings.urls')),

    # Module 7: Messaging
    path('api/messages/', include('messaging.urls')),

    # Module 8: Notifications
    path('api/notifications/', include('notifications.urls')),

    # Module 9: Payouts & Earnings
    path('api/payouts/', include('payouts.urls')),

    # Module 10: Wedding Planning & Cart
    path('api/wedding/', include('wedding.urls')),

    # Module 11: Disputes
    path('api/disputes/', include('disputes.urls')),

    # Module 12: Admin Panel
    path('api/admin/', include('admin_panel.urls')),

    # Landing page module
    path('api/landing/', include('landing.urls')),

    # Swagger UI
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
