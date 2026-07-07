from django.urls import path
from .views import DisputeCreateView, DisputeListView, DisputeResolveView, DisputeUpdateStatusView

urlpatterns = [
    path('', DisputeListView.as_view(), name='dispute-list'),
    path('create/', DisputeCreateView.as_view(), name='dispute-create'),
    path('<int:pk>/resolve/', DisputeResolveView.as_view(), name='dispute-resolve'),
    path('<int:pk>/status/', DisputeUpdateStatusView.as_view(), name='dispute-status'),
]
