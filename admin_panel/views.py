from django.db.models import Count, Sum
from django.db.models.functions import TruncDate, TruncWeek
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdminUserRole
from bookings.models import Booking
from disputes.models import Dispute
from messaging.models import Message, Conversation
from payouts.models import Earning, WithdrawalRequest
from profiles.models import VendorProfile
from reviews.models import Review
from services.models import Service
from .models import CouponPromotion, Subscription, SystemActivity
from .serializers import CouponPromotionSerializer, SubscriptionSerializer, SystemActivitySerializer


# ---------------------------------------------------------------------------
# Admin Dashboard — main view
# ---------------------------------------------------------------------------

class AdminDashboardView(APIView):
    """GET /api/admin/dashboard/ — Full admin dashboard data."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        now = timezone.now()
        week_start = now - timezone.timedelta(days=7)
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # --- Top stats ---
        total_users = User.objects.count()
        users_this_week = User.objects.filter(date_joined__gte=week_start).count()

        active_freelancers = VendorProfile.objects.filter(verification_status='VERIFIED').count()
        freelancers_this_week = VendorProfile.objects.filter(
            verification_status='VERIFIED', created_at__gte=week_start
        ).count()

        total_bookings = Booking.objects.count()
        bookings_this_week = Booking.objects.filter(created_at__gte=week_start).count()

        total_earnings = Earning.objects.aggregate(total=Sum('amount'))['total'] or 0
        earnings_this_week = Earning.objects.filter(
            created_at__gte=week_start
        ).aggregate(total=Sum('amount'))['total'] or 0

        total_payouts = WithdrawalRequest.objects.filter(status='APPROVED').aggregate(
            total=Sum('amount'))['total'] or 0
        payouts_this_week = WithdrawalRequest.objects.filter(
            status='APPROVED', created_at__gte=week_start
        ).aggregate(total=Sum('amount'))['total'] or 0

        # Platform revenue = service fees (10% of earnings) + transaction fees + subscriptions
        service_fees = round(float(total_earnings) * 0.10, 2)
        transaction_fees = round(float(total_earnings) * 0.03, 2)
        subscription_fees = float(Subscription.objects.filter(
            status='ACTIVE'
        ).aggregate(total=Sum('amount'))['total'] or 0)
        platform_revenue = service_fees + transaction_fees + subscription_fees

        # --- Platform overview chart (daily for this week) ---
        chart_users = User.objects.filter(date_joined__gte=week_start).annotate(
            date=TruncDate('date_joined')
        ).values('date').annotate(count=Count('id')).order_by('date')

        chart_bookings = Booking.objects.filter(created_at__gte=week_start).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(count=Count('id')).order_by('date')

        chart_earnings = Earning.objects.filter(created_at__gte=week_start).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(total=Sum('amount')).order_by('date')

        chart = {}
        for e in chart_users:
            d = str(e['date'])
            chart.setdefault(d, {'date': d, 'users': 0, 'bookings': 0, 'earnings': 0})
            chart[d]['users'] = e['count']
        for e in chart_bookings:
            d = str(e['date'])
            chart.setdefault(d, {'date': d, 'users': 0, 'bookings': 0, 'earnings': 0})
            chart[d]['bookings'] = e['count']
        for e in chart_earnings:
            d = str(e['date'])
            chart.setdefault(d, {'date': d, 'users': 0, 'bookings': 0, 'earnings': 0})
            chart[d]['earnings'] = float(e['total'])

        # --- Bookings by status ---
        bookings_by_status = Booking.objects.values('status').annotate(count=Count('id'))
        booking_status_data = {b['status']: b['count'] for b in bookings_by_status}

        # --- Earnings overview chart ---
        earnings_chart = Earning.objects.filter(created_at__gte=week_start).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(total=Sum('amount')).order_by('date')

        # --- Live overview ---
        active_users = User.objects.filter(is_active=True).count()
        active_bookings = Booking.objects.filter(status='CONFIRMED').count()
        new_signups_today = User.objects.filter(date_joined__date=now.date()).count()
        unresponded_messages = Message.objects.filter(is_read=False).count()

        # --- Recent bookings ---
        recent_bookings = Booking.objects.select_related(
            'client', 'service', 'service__vendor'
        ).order_by('-created_at')[:5]

        recent_bookings_data = [
            {
                'client': b.client.get_full_name(),
                'service': b.service.name,
                'freelancer': b.service.vendor.owner_name or b.service.vendor.business_name,
                'amount': str(b.total_price),
                'status': b.status,
                'date': str(b.event_date),
            }
            for b in recent_bookings
        ]

        # --- Top performing services ---
        top_services = Service.objects.annotate(
            booking_count=Count('bookings'),
            total_earnings=Sum('bookings__total_price'),
        ).order_by('-booking_count')[:5]

        top_services_data = [
            {
                'id': s.id,
                'name': s.name,
                'bookings': s.booking_count,
                'earnings': str(s.total_earnings or 0),
            }
            for s in top_services
        ]

        # --- User growth ---
        user_growth = User.objects.filter(
            date_joined__gte=month_start
        ).annotate(date=TruncDate('date_joined')).values('date').annotate(
            count=Count('id')
        ).order_by('date')

        # --- Users by role ---
        clients_count = User.objects.filter(role='CLIENT').count()
        vendors_count = User.objects.filter(role='VENDOR').count()
        admins_count = User.objects.filter(role='ADMIN').count()

        # --- Revenue breakdown ---
        promotions_fees = float(CouponPromotion.objects.filter(
            is_active=True
        ).aggregate(total=Sum('discount_value'))['total'] or 0)

        revenue_breakdown = [
            {'label': 'Service Fees', 'amount': service_fees, 'percentage': 67},
            {'label': 'Transaction Fees', 'amount': transaction_fees, 'percentage': 13},
            {'label': 'Subscription Fees', 'amount': subscription_fees, 'percentage': 12},
            {'label': 'Promotions & Others', 'amount': promotions_fees, 'percentage': 8},
        ]

        # --- Disputes overview ---
        disputes_open = Dispute.objects.filter(status='OPEN').count()
        disputes_in_review = Dispute.objects.filter(status='IN_REVIEW').count()
        disputes_resolved = Dispute.objects.filter(status='RESOLVED').count()
        total_disputes = disputes_open + disputes_in_review + disputes_resolved

        # --- Recent system activity ---
        activities = SystemActivity.objects.order_by('-created_at')[:5]

        return Response({
            'top_stats': {
                'total_users': total_users,
                'users_this_week_growth': users_this_week,
                'active_freelancers': active_freelancers,
                'freelancers_this_week_growth': freelancers_this_week,
                'total_bookings': total_bookings,
                'bookings_this_week_growth': bookings_this_week,
                'total_earnings': total_earnings,
                'earnings_this_week_growth': earnings_this_week,
                'total_payouts': total_payouts,
                'payouts_this_week_growth': payouts_this_week,
                'platform_revenue': platform_revenue,
            },
            'platform_overview_chart': list(chart.values()),
            'bookings_by_status': {
                'completed': booking_status_data.get('COMPLETED', 0),
                'pending': booking_status_data.get('PENDING', 0),
                'in_progress': booking_status_data.get('CONFIRMED', 0),
                'cancelled': booking_status_data.get('CANCELLED', 0),
                'total': total_bookings,
            },
            'earnings_overview_chart': [
                {'date': str(e['date']), 'amount': float(e['total'])}
                for e in earnings_chart
            ],
            'live_overview': {
                'active_users': active_users,
                'active_freelancers': active_freelancers,
                'active_bookings': active_bookings,
                'new_signups_today': new_signups_today,
                'unresponded_messages': unresponded_messages,
            },
            'recent_bookings': recent_bookings_data,
            'top_performing_services': top_services_data,
            'user_growth_chart': [
                {'date': str(e['date']), 'count': e['count']}
                for e in user_growth
            ],
            'users_by_role': {
                'total': total_users,
                'clients': clients_count,
                'freelancers': vendors_count,
                'admins': admins_count,
            },
            'revenue_breakdown': revenue_breakdown,
            'disputes_overview': {
                'total': total_disputes,
                'open': disputes_open,
                'in_review': disputes_in_review,
                'resolved': disputes_resolved,
            },
            'recent_system_activity': SystemActivitySerializer(activities, many=True).data,
        })


# ---------------------------------------------------------------------------
# Admin — Users management
# ---------------------------------------------------------------------------

class AdminUserListView(APIView):
    """GET /api/admin/users/ — List all users with filters."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        role = request.query_params.get('role', '').strip()
        if role:
            users = users.filter(role=role.upper())
        search = request.query_params.get('search', '').strip()
        if search:
            from django.db.models import Q
            users = users.filter(
                Q(email__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search)
            )
        data = [
            {
                'id': u.id,
                'email': u.email,
                'full_name': u.get_full_name(),
                'role': u.role,
                'is_active': u.is_active,
                'is_email_verified': u.is_email_verified,
                'date_joined': str(u.date_joined),
            }
            for u in users
        ]
        return Response(data)


class AdminUserActivateView(APIView):
    """PATCH /api/admin/users/{id}/activate/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        user = _get_user(pk)
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.is_active = True
        user.save()
        _log_activity('USER_REGISTERED', f'{user.get_full_name()} account activated', request.user)
        return Response({'message': f'{user.email} activated.'})


class AdminUserDeactivateView(APIView):
    """PATCH /api/admin/users/{id}/deactivate/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        user = _get_user(pk)
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.is_active = False
        user.save()
        return Response({'message': f'{user.email} deactivated.'})


# ---------------------------------------------------------------------------
# Admin — Vendor verification
# ---------------------------------------------------------------------------

class AdminVendorListView(APIView):
    """GET /api/admin/freelancers/ — All vendors with verification status filter."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        vendors = VendorProfile.objects.select_related('user').all()
        status_filter = request.query_params.get('status', '').strip()
        if status_filter:
            vendors = vendors.filter(verification_status=status_filter.upper())
        data = [
            {
                'id': v.id,
                'business_name': v.business_name,
                'owner_name': v.owner_name,
                'category': v.business_category,
                'location': v.location,
                'verification_status': v.verification_status,
                'email': v.user.email,
                'created_at': str(v.created_at),
            }
            for v in vendors
        ]
        return Response(data)


class AdminVendorVerifyView(APIView):
    """PATCH /api/admin/freelancers/{id}/verify/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            vendor = VendorProfile.objects.get(pk=pk)
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor not found.'}, status=status.HTTP_404_NOT_FOUND)
        vendor.verification_status = 'VERIFIED'
        vendor.save()
        _log_activity('VENDOR_VERIFIED', f'{vendor.business_name} verified', request.user)
        return Response({'message': f'{vendor.business_name} verified.'})


class AdminVendorRejectView(APIView):
    """PATCH /api/admin/freelancers/{id}/reject/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            vendor = VendorProfile.objects.get(pk=pk)
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor not found.'}, status=status.HTTP_404_NOT_FOUND)
        vendor.verification_status = 'REJECTED'
        vendor.save()
        return Response({'message': f'{vendor.business_name} rejected.'})


# ---------------------------------------------------------------------------
# Admin — Bookings
# ---------------------------------------------------------------------------

class AdminBookingListView(APIView):
    """GET /api/admin/bookings/ — All bookings."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        bookings = Booking.objects.select_related(
            'client', 'service', 'service__vendor'
        ).order_by('-created_at')
        status_filter = request.query_params.get('status', '').strip()
        if status_filter:
            bookings = bookings.filter(status=status_filter.upper())
        data = [
            {
                'id': b.id,
                'client': b.client.get_full_name(),
                'service': b.service.name,
                'freelancer': b.service.vendor.business_name,
                'amount': str(b.total_price),
                'status': b.status,
                'event_date': str(b.event_date),
                'created_at': str(b.created_at),
            }
            for b in bookings
        ]
        return Response(data)


# ---------------------------------------------------------------------------
# Admin — Earnings & Payouts
# ---------------------------------------------------------------------------

class AdminEarningsView(APIView):
    """GET /api/admin/earnings/ — Platform earnings overview."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        earnings = Earning.objects.select_related('vendor', 'booking__service').order_by('-created_at')
        total = earnings.aggregate(total=Sum('amount'))['total'] or 0
        data = [
            {
                'id': e.id,
                'vendor': e.vendor.get_full_name(),
                'service': e.booking.service.name,
                'amount': str(e.amount),
                'created_at': str(e.created_at),
            }
            for e in earnings
        ]
        return Response({'total_earnings': total, 'earnings': data})


class AdminPayoutsView(APIView):
    """GET /api/admin/payouts/ — All withdrawal requests."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        withdrawals = WithdrawalRequest.objects.select_related('vendor').order_by('-created_at')
        data = [
            {
                'id': w.id,
                'vendor': w.vendor.get_full_name(),
                'amount': str(w.amount),
                'status': w.status,
                'payment_method': w.payment_method,
                'created_at': str(w.created_at),
            }
            for w in withdrawals
        ]
        return Response(data)


class AdminPayoutApproveView(APIView):
    """PATCH /api/admin/payouts/{id}/approve/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            withdrawal = WithdrawalRequest.objects.get(pk=pk)
        except WithdrawalRequest.DoesNotExist:
            return Response({'error': 'Withdrawal not found.'}, status=status.HTTP_404_NOT_FOUND)
        withdrawal.status = 'APPROVED'
        withdrawal.save()
        _log_activity(
            'PAYOUT_PROCESSED',
            f'Payout of {withdrawal.amount} approved for {withdrawal.vendor.get_full_name()}',
            request.user
        )
        return Response({'message': 'Payout approved.'})


class AdminPayoutRejectView(APIView):
    """PATCH /api/admin/payouts/{id}/reject/"""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            withdrawal = WithdrawalRequest.objects.get(pk=pk)
        except WithdrawalRequest.DoesNotExist:
            return Response({'error': 'Withdrawal not found.'}, status=status.HTTP_404_NOT_FOUND)
        withdrawal.status = 'REJECTED'
        withdrawal.save()
        return Response({'message': 'Payout rejected.'})


# ---------------------------------------------------------------------------
# Admin — Reviews & Ratings
# ---------------------------------------------------------------------------

class AdminReviewListView(APIView):
    """GET /api/admin/reviews/ — All reviews."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        reviews = Review.objects.select_related('client', 'service').order_by('-created_at')
        data = [
            {
                'id': r.id,
                'client': r.client.get_full_name(),
                'service': r.service.name,
                'rating': r.rating,
                'comment': r.comment,
                'created_at': str(r.created_at),
            }
            for r in reviews
        ]
        return Response(data)


class AdminReviewDeleteView(APIView):
    """DELETE /api/admin/reviews/{id}/ — Admin deletes inappropriate review."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def delete(self, request, pk):
        try:
            review = Review.objects.get(pk=pk)
        except Review.DoesNotExist:
            return Response({'error': 'Review not found.'}, status=status.HTTP_404_NOT_FOUND)
        review.delete()
        return Response({'message': 'Review deleted.'})


# ---------------------------------------------------------------------------
# Admin — Services
# ---------------------------------------------------------------------------

class AdminServiceListView(APIView):
    """GET /api/admin/services/ — All services."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        services = Service.objects.select_related('vendor').annotate(
            booking_count=Count('bookings')
        ).order_by('-created_at')
        data = [
            {
                'id': s.id,
                'name': s.name,
                'vendor': s.vendor.business_name,
                'category': s.category,
                'price': str(s.price),
                'location': s.location,
                'is_available': s.is_available,
                'booking_count': s.booking_count,
            }
            for s in services
        ]
        return Response(data)


class AdminServiceDeleteView(APIView):
    """DELETE /api/admin/services/{id}/ — Admin removes a service."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def delete(self, request, pk):
        try:
            service = Service.objects.get(pk=pk)
        except Service.DoesNotExist:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        service.delete()
        return Response({'message': 'Service removed.'})


# ---------------------------------------------------------------------------
# Admin — Subscriptions
# ---------------------------------------------------------------------------

class AdminSubscriptionListView(APIView):
    """GET /api/admin/subscriptions/ — All subscriptions."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        subs = Subscription.objects.select_related('vendor').all()
        serializer = SubscriptionSerializer(subs, many=True)
        return Response(serializer.data)


class AdminSubscriptionCreateView(APIView):
    """POST /api/admin/subscriptions/ — Create a subscription for a vendor."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def post(self, request):
        serializer = SubscriptionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Admin — Coupons & Promotions
# ---------------------------------------------------------------------------

class AdminCouponListView(APIView):
    """GET /api/admin/coupons/ — All coupons."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        coupons = CouponPromotion.objects.all()
        serializer = CouponPromotionSerializer(coupons, many=True)
        return Response(serializer.data)


class AdminCouponCreateView(APIView):
    """POST /api/admin/coupons/ — Create a coupon."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def post(self, request):
        serializer = CouponPromotionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminCouponDeleteView(APIView):
    """DELETE /api/admin/coupons/{id}/ — Delete a coupon."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def delete(self, request, pk):
        try:
            coupon = CouponPromotion.objects.get(pk=pk)
        except CouponPromotion.DoesNotExist:
            return Response({'error': 'Coupon not found.'}, status=status.HTTP_404_NOT_FOUND)
        coupon.delete()
        return Response({'message': 'Coupon deleted.'})


# ---------------------------------------------------------------------------
# Admin — System Activity
# ---------------------------------------------------------------------------

class AdminSystemActivityView(APIView):
    """GET /api/admin/activity/ — Recent system activity log."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        activities = SystemActivity.objects.order_by('-created_at')[:20]
        serializer = SystemActivitySerializer(activities, many=True)
        return Response(serializer.data)


# ---------------------------------------------------------------------------
# Admin — Reports & Analytics
# ---------------------------------------------------------------------------

class AdminReportsView(APIView):
    """GET /api/admin/reports/ — Detailed platform analytics."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        now = timezone.now()
        start = request.query_params.get('start')
        end = request.query_params.get('end')

        bookings = Booking.objects.all()
        earnings = Earning.objects.all()

        if start:
            bookings = bookings.filter(created_at__date__gte=start)
            earnings = earnings.filter(created_at__date__gte=start)
        if end:
            bookings = bookings.filter(created_at__date__lte=end)
            earnings = earnings.filter(created_at__date__lte=end)

        return Response({
            'total_bookings': bookings.count(),
            'total_earnings': str(earnings.aggregate(total=Sum('amount'))['total'] or 0),
            'total_users': User.objects.count(),
            'total_vendors': VendorProfile.objects.count(),
            'total_services': Service.objects.count(),
            'total_reviews': Review.objects.count(),
            'total_disputes': Dispute.objects.count(),
            'open_disputes': Dispute.objects.filter(status='OPEN').count(),
        })


# ---------------------------------------------------------------------------
# Admin — Transactions (combined earnings + withdrawals)
# ---------------------------------------------------------------------------

class AdminTransactionListView(APIView):
    """GET /api/admin/transactions/ — All platform transactions."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def get(self, request):
        earnings = Earning.objects.select_related(
            'vendor', 'booking__service'
        ).order_by('-created_at')

        withdrawals = WithdrawalRequest.objects.select_related(
            'vendor'
        ).order_by('-created_at')

        transactions = []

        for e in earnings:
            transactions.append({
                'id': f'TXN-E-{e.id}',
                'type': 'EARNING',
                'vendor': e.vendor.get_full_name(),
                'service': e.booking.service.name,
                'amount': str(e.amount),
                'status': 'Completed',
                'date': str(e.created_at.date()),
            })

        for w in withdrawals:
            transactions.append({
                'id': f'TXN-W-{w.id}',
                'type': 'WITHDRAWAL',
                'vendor': w.vendor.get_full_name(),
                'service': '-',
                'amount': str(w.amount),
                'status': w.status,
                'payment_method': w.payment_method,
                'date': str(w.created_at.date()),
            })

        # Sort by date descending
        transactions.sort(key=lambda x: x['date'], reverse=True)

        return Response(transactions)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_user(pk):
    try:
        return User.objects.get(pk=pk)
    except User.DoesNotExist:
        return None


def _log_activity(activity_type, description, triggered_by=None):
    SystemActivity.objects.create(
        activity_type=activity_type,
        title=dict(SystemActivity.ActivityType.choices).get(activity_type, activity_type),
        description=description,
        triggered_by=triggered_by,
    )
