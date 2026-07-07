from django.urls import path
from .views import (
    AdminDashboardView,
    AdminUserListView,
    AdminUserActivateView,
    AdminUserDeactivateView,
    AdminVendorListView,
    AdminVendorVerifyView,
    AdminVendorRejectView,
    AdminBookingListView,
    AdminEarningsView,
    AdminPayoutsView,
    AdminPayoutApproveView,
    AdminPayoutRejectView,
    AdminReviewListView,
    AdminReviewDeleteView,
    AdminServiceListView,
    AdminServiceDeleteView,
    AdminSubscriptionListView,
    AdminSubscriptionCreateView,
    AdminCouponListView,
    AdminCouponCreateView,
    AdminCouponDeleteView,
    AdminSystemActivityView,
    AdminReportsView,
    AdminTransactionListView,
)

urlpatterns = [
    # Dashboard
    path('dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),

    # Users
    path('users/', AdminUserListView.as_view(), name='admin-user-list'),
    path('users/<int:pk>/activate/', AdminUserActivateView.as_view(), name='admin-user-activate'),
    path('users/<int:pk>/deactivate/', AdminUserDeactivateView.as_view(), name='admin-user-deactivate'),

    # Freelancers/Vendors
    path('freelancers/', AdminVendorListView.as_view(), name='admin-vendor-list'),
    path('freelancers/<int:pk>/verify/', AdminVendorVerifyView.as_view(), name='admin-vendor-verify'),
    path('freelancers/<int:pk>/reject/', AdminVendorRejectView.as_view(), name='admin-vendor-reject'),

    # Bookings
    path('bookings/', AdminBookingListView.as_view(), name='admin-booking-list'),

    # Earnings & Payouts
    path('earnings/', AdminEarningsView.as_view(), name='admin-earnings'),
    path('payouts/', AdminPayoutsView.as_view(), name='admin-payouts'),
    path('payouts/<int:pk>/approve/', AdminPayoutApproveView.as_view(), name='admin-payout-approve'),
    path('payouts/<int:pk>/reject/', AdminPayoutRejectView.as_view(), name='admin-payout-reject'),

    # Reviews
    path('reviews/', AdminReviewListView.as_view(), name='admin-review-list'),
    path('reviews/<int:pk>/', AdminReviewDeleteView.as_view(), name='admin-review-delete'),

    # Services
    path('services/', AdminServiceListView.as_view(), name='admin-service-list'),
    path('services/<int:pk>/', AdminServiceDeleteView.as_view(), name='admin-service-delete'),

    # Subscriptions
    path('subscriptions/', AdminSubscriptionListView.as_view(), name='admin-subscription-list'),
    path('subscriptions/create/', AdminSubscriptionCreateView.as_view(), name='admin-subscription-create'),

    # Coupons & Promotions
    path('coupons/', AdminCouponListView.as_view(), name='admin-coupon-list'),
    path('coupons/create/', AdminCouponCreateView.as_view(), name='admin-coupon-create'),
    path('coupons/<int:pk>/', AdminCouponDeleteView.as_view(), name='admin-coupon-delete'),

    # System Activity
    path('activity/', AdminSystemActivityView.as_view(), name='admin-activity'),

    # Reports
    path('reports/', AdminReportsView.as_view(), name='admin-reports'),

    # Transactions
    path('transactions/', AdminTransactionListView.as_view(), name='admin-transactions'),
]
