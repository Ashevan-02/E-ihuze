from django.urls import path
from .views import (
    ServiceListView,
    ServiceDetailView,
    PopularServicesView,
    VendorServiceListView,
    VendorServiceCreateView,
    VendorServiceUpdateView,
    VendorServiceDeleteView,
    VendorServiceImageUploadView,
    ServiceAvailabilityView,
    VendorAnalyticsView,
    VendorPublicProfileView,
    VendorBrowseView,
)

urlpatterns = [
    # Public
    path('', ServiceListView.as_view(), name='service-list'),
    path('popular/', PopularServicesView.as_view(), name='service-popular'),
    path('vendors/', VendorBrowseView.as_view(), name='vendor-browse'),
    path('vendors/<int:pk>/profile/', VendorPublicProfileView.as_view(), name='vendor-public-profile'),
    path('<int:pk>/', ServiceDetailView.as_view(), name='service-detail'),

    # Vendor management
    path('mine/', VendorServiceListView.as_view(), name='vendor-service-list'),
    path('create/', VendorServiceCreateView.as_view(), name='vendor-service-create'),
    path('<int:pk>/update/', VendorServiceUpdateView.as_view(), name='vendor-service-update'),
    path('<int:pk>/delete/', VendorServiceDeleteView.as_view(), name='vendor-service-delete'),
    path('<int:pk>/images/', VendorServiceImageUploadView.as_view(), name='vendor-service-images'),
    path('<int:pk>/availability/', ServiceAvailabilityView.as_view(), name='service-availability'),
    path('<int:pk>/availability/<int:date_id>/', ServiceAvailabilityView.as_view(), name='service-availability-delete'),

    # Analytics
    path('analytics/', VendorAnalyticsView.as_view(), name='vendor-analytics'),
]
