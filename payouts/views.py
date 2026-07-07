from django.db.models import Avg, Count, Sum
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsVendor
from .models import Earning, WithdrawalRequest
from .serializers import EarningSerializer, WithdrawalRequestSerializer


class EarningListView(APIView):
    """GET /api/payouts/ — Full earnings page data."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

        earnings = Earning.objects.filter(vendor=request.user)

        this_month = earnings.filter(created_at__gte=month_start).aggregate(total=Sum('amount'))['total'] or 0
        this_year = earnings.filter(created_at__gte=year_start).aggregate(total=Sum('amount'))['total'] or 0
        all_time = earnings.aggregate(total=Sum('amount'))['total'] or 0
        avg_per_booking = earnings.aggregate(avg=Avg('amount'))['avg'] or 0

        # Earnings chart — daily for current month
        chart_data = earnings.filter(
            created_at__gte=month_start
        ).annotate(date=TruncDate('created_at')).values('date').annotate(
            total=Sum('amount')
        ).order_by('date')

        # Earnings by service breakdown
        by_service = earnings.values(
            'booking__service__name'
        ).annotate(total=Sum('amount')).order_by('-total')

        total_for_percent = all_time or 1
        earnings_by_service = [
            {
                'service': e['booking__service__name'],
                'amount': str(e['total']),
                'percentage': round((e['total'] / total_for_percent) * 100, 1),
            }
            for e in by_service
        ]

        # Recent transactions
        recent = earnings.select_related(
            'booking__service', 'booking__client'
        ).order_by('-created_at')[:10]

        serializer = EarningSerializer(recent, many=True)

        return Response({
            'summary': {
                'this_month': this_month,
                'this_year': this_year,
                'all_time': all_time,
                'average_per_booking': round(avg_per_booking, 2),
            },
            'chart_data': [
                {'date': str(e['date']), 'amount': str(e['total'])}
                for e in chart_data
            ],
            'earnings_by_service': earnings_by_service,
            'recent_transactions': serializer.data,
        })


class WithdrawalRequestView(APIView):
    """
    GET /api/payouts/withdrawals/ — Payout history + available balance.
    POST /api/payouts/withdrawals/ — Request a withdrawal.
    """
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        now = timezone.now()
        year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

        earnings = Earning.objects.filter(vendor=request.user)
        total_earned = earnings.aggregate(total=Sum('amount'))['total'] or 0

        withdrawals = WithdrawalRequest.objects.filter(vendor=request.user)
        total_withdrawn = withdrawals.filter(status='APPROVED').aggregate(total=Sum('amount'))['total'] or 0
        pending_amount = withdrawals.filter(status='PENDING').aggregate(total=Sum('amount'))['total'] or 0
        this_year_payouts = withdrawals.filter(
            status='APPROVED', created_at__gte=year_start
        ).aggregate(total=Sum('amount'))['total'] or 0
        payout_count = withdrawals.filter(status='APPROVED', created_at__gte=year_start).count()

        available_balance = total_earned - total_withdrawn - pending_amount

        serializer = WithdrawalRequestSerializer(withdrawals, many=True)

        return Response({
            'available_balance': available_balance,
            'total_payouts_this_year': this_year_payouts,
            'payout_count_this_year': payout_count,
            'pending_amount': pending_amount,
            'payout_history': serializer.data,
        })

    def post(self, request):
        serializer = WithdrawalRequestSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            earnings = Earning.objects.filter(vendor=request.user)
            total_earned = earnings.aggregate(total=Sum('amount'))['total'] or 0
            withdrawals = WithdrawalRequest.objects.filter(vendor=request.user)
            total_withdrawn = withdrawals.filter(status='APPROVED').aggregate(total=Sum('amount'))['total'] or 0
            pending = withdrawals.filter(status='PENDING').aggregate(total=Sum('amount'))['total'] or 0
            available = total_earned - total_withdrawn - pending

            requested = serializer.validated_data['amount']
            if requested > available:
                return Response(
                    {'error': f'Insufficient balance. Available: {available}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
