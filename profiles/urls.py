from django.urls import path
from .views import (
    UserListView,
    UserDetailView,
    UserUpdateView,
    UserDeleteView,
    MeView,
    ClientProfileView,
    VendorProfileView,
    VendorVerifyView,
    VendorRejectView,
)

urlpatterns = [
    # Own profile
    path('me/', MeView.as_view(), name='user-me'),

    # Client profile
    path('client-profile/', ClientProfileView.as_view(), name='client-profile'),

    # Vendor profile
    path('vendor-profile/', VendorProfileView.as_view(), name='vendor-profile'),

    # Vendor verification (admin only)
    path('vendors/<int:pk>/verify/', VendorVerifyView.as_view(), name='vendor-verify'),
    path('vendors/<int:pk>/reject/', VendorRejectView.as_view(), name='vendor-reject'),

    # User management (admin or owner)
    path('', UserListView.as_view(), name='user-list'),
    path('<int:pk>/', UserDetailView.as_view(), name='user-detail'),
    path('<int:pk>/update/', UserUpdateView.as_view(), name='user-update'),
    path('<int:pk>/delete/', UserDeleteView.as_view(), name='user-delete'),
]
