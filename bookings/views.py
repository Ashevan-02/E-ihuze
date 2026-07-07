from django.db.models import Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient, IsVendor
from .models import Booking
from .serializers import BookingSerializer, VendorBookingSerializer


# ---------------------------------------------------------------------------
# Client bookings
# ---------------------------------------------------------------------------

class BookingListView(APIView):
    """GET /api/bookings/ — List client's own bookings."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        bookings = Booking.objects.filter(client=request.user).select_related('service')
        serializer = BookingSerializer(bookings, many=True, context={'request': request})
        return Response(serializer.data)


class BookingCreateView(APIView):
    """POST /api/bookings/create/ — Client creates a booking."""
    permission_classes = [IsAuthenticated, IsClient]

    def post(self, request):
        serializer = BookingSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            booking = serializer.save()
            # Create notification for vendor
            _notify_vendor(booking)
            try:
                from admin_panel.models import SystemActivity
                SystemActivity.objects.create(
                    activity_type=SystemActivity.ActivityType.BOOKING_CREATED,
                    title='Booking Created',
                    description=f"Client {request.user.email} scheduled service '{booking.service.name}' for {booking.event_date}",
                    triggered_by=request.user
                )
            except Exception as e:
                print("Error logging activity:", e)
            return Response(
                BookingSerializer(booking, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BookingDetailView(APIView):
    """GET /api/bookings/{id}/ — Client views booking detail."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request, pk):
        booking = _get_client_booking(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(BookingSerializer(booking, context={'request': request}).data)


class BookingCancelView(APIView):
    """PATCH /api/bookings/{id}/cancel/ — Client cancels a booking."""
    permission_classes = [IsAuthenticated, IsClient]

    def patch(self, request, pk):
        booking = _get_client_booking(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)
        if booking.status == Booking.Status.COMPLETED:
            return Response({'error': 'Cannot cancel a completed booking.'}, status=status.HTTP_400_BAD_REQUEST)
        booking.status = Booking.Status.CANCELLED
        booking.save()
        try:
            from admin_panel.models import SystemActivity
            SystemActivity.objects.create(
                activity_type=SystemActivity.ActivityType.BOOKING_CREATED,
                title='Booking Cancelled',
                description=f"Client {request.user.email} cancelled booking of '{booking.service.name}'",
                triggered_by=request.user
            )
        except Exception as e:
            print("Error logging activity:", e)
        return Response({'message': 'Booking cancelled.'})


# ---------------------------------------------------------------------------
# Vendor bookings
# ---------------------------------------------------------------------------

class VendorBookingListView(APIView):
    """GET /api/bookings/vendor/ — Vendor lists all bookings for their services."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        bookings = Booking.objects.filter(
            service__vendor__user=request.user
        ).select_related('service', 'client')
        serializer = VendorBookingSerializer(bookings, many=True, context={'request': request})
        return Response(serializer.data)


class VendorBookingConfirmView(APIView):
    """PATCH /api/bookings/{id}/confirm/ — Vendor confirms a booking."""
    permission_classes = [IsAuthenticated, IsVendor]

    def patch(self, request, pk):
        booking = _get_vendor_booking(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)
        if booking.status != Booking.Status.PENDING:
            return Response({'error': 'Only pending bookings can be confirmed.'}, status=status.HTTP_400_BAD_REQUEST)
        booking.status = Booking.Status.CONFIRMED
        booking.save()
        _notify_client(booking, 'Booking Confirmed', f'Your booking for {booking.service.name} has been confirmed.')
        try:
            from admin_panel.models import SystemActivity
            SystemActivity.objects.create(
                activity_type=SystemActivity.ActivityType.BOOKING_CREATED,
                title='Booking Confirmed',
                description=f"Vendor {request.user.email} confirmed booking of '{booking.service.name}' by {booking.client.email}",
                triggered_by=request.user
            )
        except Exception as e:
            print("Error logging activity:", e)
        return Response({'message': 'Booking confirmed.'})


class VendorBookingCompleteView(APIView):
    """PATCH /api/bookings/{id}/complete/ — Vendor marks a booking as completed."""
    permission_classes = [IsAuthenticated, IsVendor]

    def patch(self, request, pk):
        booking = _get_vendor_booking(pk, request.user)
        if not booking:
            return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)
        if booking.status != Booking.Status.CONFIRMED:
            return Response({'error': 'Only confirmed bookings can be completed.'}, status=status.HTTP_400_BAD_REQUEST)
        booking.status = Booking.Status.COMPLETED
        booking.save()
        
        # Auto-create earning record
        _create_earning(booking)
        
        # Send notifications
        _notify_client(booking, 'Service Completed', f'Your booking for {booking.service.name} is marked complete.')
        
        # Log system-wide audit activity
        try:
            from admin_panel.models import SystemActivity
            SystemActivity.objects.create(
                activity_type=SystemActivity.ActivityType.BOOKING_CREATED,
                title='Booking Completed',
                description=f"Vendor {request.user.email} completed booking of '{booking.service.name}' by {booking.client.email}",
                triggered_by=request.user
            )
        except Exception as e:
            print("Error logging activity:", e)
            
        return Response({'message': 'Booking marked as completed.'})


class VendorCalendarView(APIView):
    """GET /api/bookings/vendor/calendar/?month=5&year=2025 — Bookings by month for calendar."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        month = int(request.query_params.get('month', timezone.now().month))
        year = int(request.query_params.get('year', timezone.now().year))
        bookings = Booking.objects.filter(
            service__vendor__user=request.user,
            event_date__month=month,
            event_date__year=year,
        ).select_related('service', 'client')
        serializer = VendorBookingSerializer(bookings, many=True, context={'request': request})
        return Response(serializer.data)


class VendorDashboardView(APIView):
    """GET /api/bookings/vendor/dashboard/ — Vendor dashboard stats."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        from reviews.models import Review
        from payouts.models import Earning

        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        vendor_bookings = Booking.objects.filter(service__vendor__user=request.user)
        service_ids = request.user.vendor_profile.services.values_list('id', flat=True)
        reviews = Review.objects.filter(service_id__in=service_ids)
        earnings = Earning.objects.filter(vendor=request.user)

        total_bookings = vendor_bookings.count()
        pending_bookings = vendor_bookings.filter(status='PENDING').count()
        this_month_bookings = vendor_bookings.filter(created_at__gte=month_start).count()

        total_earnings = earnings.aggregate(total=Sum('amount'))['total'] or 0
        this_month_earnings = earnings.filter(created_at__gte=month_start).aggregate(total=Sum('amount'))['total'] or 0

        total_reviews = reviews.count()
        avg_rating = round(sum(r.rating for r in reviews) / total_reviews, 1) if total_reviews > 0 else 0.0

        upcoming = vendor_bookings.filter(
            status__in=['PENDING', 'CONFIRMED'],
            event_date__gte=now.date()
        ).order_by('event_date')[:5]

        recent_reviews = reviews.order_by('-created_at')[:5]

        from .serializers import VendorBookingSerializer
        from reviews.serializers import ReviewSerializer

        return Response({
            'stats': {
                'total_bookings': total_bookings,
                'pending_bookings': pending_bookings,
                'this_month_bookings': this_month_bookings,
                'total_earnings': total_earnings,
                'this_month_earnings': this_month_earnings,
                'total_reviews': total_reviews,
                'average_rating': avg_rating,
            },
            'upcoming_bookings': VendorBookingSerializer(upcoming, many=True, context={'request': request}).data,
            'recent_reviews': ReviewSerializer(recent_reviews, many=True).data,
        })


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_client_booking(pk, user):
    try:
        return Booking.objects.get(pk=pk, client=user)
    except Booking.DoesNotExist:
        return None


def _get_vendor_booking(pk, user):
    try:
        return Booking.objects.get(pk=pk, service__vendor__user=user)
    except Booking.DoesNotExist:
        return None


def _notify_vendor(booking):
    from notifications.models import Notification
    vendor_user = booking.service.vendor.user
    Notification.objects.create(
        user=vendor_user,
        title='New Booking Request',
        message=f'{booking.client.get_full_name()} booked {booking.service.name} for {booking.event_date}.',
        notification_type='BOOKING',
    )


def _notify_client(booking, title, message):
    from notifications.models import Notification
    Notification.objects.create(
        user=booking.client,
        title=title,
        message=message,
        notification_type='BOOKING',
    )


def _create_earning(booking):
    from payouts.models import Earning
    Earning.objects.get_or_create(
        booking=booking,
        defaults={'vendor': booking.service.vendor.user, 'amount': booking.total_price}
    )
