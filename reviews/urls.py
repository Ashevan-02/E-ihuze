from django.urls import path
from .views import ReviewListView, ReviewCreateView, VendorReviewListView, MyReviewListView

urlpatterns = [
    path('', ReviewListView.as_view(), name='review-list'),
    path('create/', ReviewCreateView.as_view(), name='review-create'),
    path('vendor/', VendorReviewListView.as_view(), name='vendor-review-list'),
    path('mine/', MyReviewListView.as_view(), name='my-review-list'),
]
