from django.urls import path
from .views import (
    BookingListView,
    BookingCreateView,
    BookingDetailView,
    BookingCancelView,
    VendorBookingListView,
    VendorBookingConfirmView,
    VendorBookingCompleteView,
    VendorCalendarView,
    VendorDashboardView,
)

urlpatterns = [
    # Client
    path('', BookingListView.as_view(), name='booking-list'),
    path('create/', BookingCreateView.as_view(), name='booking-create'),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('<int:pk>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),

    # Vendor
    path('vendor/', VendorBookingListView.as_view(), name='vendor-booking-list'),
    path('vendor/dashboard/', VendorDashboardView.as_view(), name='vendor-dashboard'),
    path('vendor/calendar/', VendorCalendarView.as_view(), name='vendor-calendar'),
    path('<int:pk>/confirm/', VendorBookingConfirmView.as_view(), name='booking-confirm'),
    path('<int:pk>/complete/', VendorBookingCompleteView.as_view(), name='booking-complete'),
]
