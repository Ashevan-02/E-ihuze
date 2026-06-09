from django.urls import path
from .views import (
    WeddingPlanCreateView,
    WeddingPlanListView,
    WeddingPlanDeleteView,
    VendorSearchView,
    CartListView,
    CartAddView,
    CartRemoveView,
    CartCountView,
)

urlpatterns = [
    # Wedding plan
    path('plan/', WeddingPlanCreateView.as_view(), name='wedding-plan-create'),
    path('plans/', WeddingPlanListView.as_view(), name='wedding-plan-list'),
    path('plans/<int:pk>/', WeddingPlanDeleteView.as_view(), name='wedding-plan-delete'),

    # Enhanced search
    path('search/', VendorSearchView.as_view(), name='vendor-search'),

    # Cart
    path('cart/', CartListView.as_view(), name='cart-list'),
    path('cart/add/', CartAddView.as_view(), name='cart-add'),
    path('cart/count/', CartCountView.as_view(), name='cart-count'),
    path('cart/<int:pk>/remove/', CartRemoveView.as_view(), name='cart-remove'),
]
