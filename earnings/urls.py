from django.urls import path
from .views import EarningListView, WithdrawalRequestView

urlpatterns = [
    path('', EarningListView.as_view(), name='earning-list'),
    path('withdrawals/', WithdrawalRequestView.as_view(), name='withdrawal-list'),
]
