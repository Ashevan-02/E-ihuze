from django.db.models import Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsVendor
from .models import Earning, WithdrawalRequest
from .serializers import EarningSerializer, WithdrawalRequestSerializer


class EarningListView(APIView):
    """GET /api/earnings/ — Vendor's earnings history."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        earnings = Earning.objects.filter(vendor=request.user)

        total = earnings.aggregate(total=Sum('amount'))['total'] or 0
        this_month = earnings.filter(created_at__gte=month_start).aggregate(total=Sum('amount'))['total'] or 0

        serializer = EarningSerializer(earnings, many=True)
        return Response({
            'total_earnings': total,
            'this_month_earnings': this_month,
            'earnings': serializer.data,
        })


class WithdrawalRequestView(APIView):
    """
    GET /api/earnings/withdrawals/ — List withdrawal requests.
    POST /api/earnings/withdrawals/ — Request a withdrawal.
    """
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        withdrawals = WithdrawalRequest.objects.filter(vendor=request.user)
        serializer = WithdrawalRequestSerializer(withdrawals, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = WithdrawalRequestSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            # Check if requested amount doesn't exceed total earnings
            total = Earning.objects.filter(vendor=request.user).aggregate(total=Sum('amount'))['total'] or 0
            requested = serializer.validated_data['amount']
            if requested > total:
                return Response(
                    {'error': f'Insufficient earnings. Available: {total}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
