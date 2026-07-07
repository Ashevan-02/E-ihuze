from django.db.models import Count, Q, Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsVendor
from profiles.models import VendorProfile
from .models import Service, ServiceAnalytics, ServiceAvailability, ServiceImage
from .serializers import (
    ServiceAvailabilitySerializer,
    ServiceCardSerializer,
    ServiceSerializer,
    ServiceWriteSerializer,
)


# ---------------------------------------------------------------------------
# Public
# ---------------------------------------------------------------------------

class ServiceListView(APIView):
    """GET /api/services/ — List all services with search and filter."""
    permission_classes = [AllowAny]

    def get(self, request):
        services = Service.objects.filter(is_available=True).select_related('vendor')

        search = request.query_params.get('search', '').strip()
        if search:
            services = services.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(location__icontains=search) |
                Q(vendor__business_name__icontains=search)
            )

        category = request.query_params.get('category', '').strip()
        if category:
            services = services.filter(category=category.upper())

        location = request.query_params.get('location', '').strip()
        if location:
            services = services.filter(location__icontains=location)

        serializer = ServiceCardSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)


class ServiceDetailView(APIView):
    """GET /api/services/{id}/ — View full service detail and record a view."""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        service = _get_service(pk)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        service.record_view()
        serializer = ServiceSerializer(service, context={'request': request})
        return Response(serializer.data)


class PopularServicesView(APIView):
    """GET /api/services/popular/ — Top services ordered by booking count."""
    permission_classes = [AllowAny]

    def get(self, request):
        services = Service.objects.filter(
            is_available=True
        ).select_related('vendor').annotate(
            booking_count=Count('bookings')
        ).order_by('-booking_count')[:10]
        serializer = ServiceCardSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)


# ---------------------------------------------------------------------------
# Vendor — manage own services
# ---------------------------------------------------------------------------

class VendorServiceListView(APIView):
    """GET /api/services/mine/ — List vendor's own services."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        try:
            vendor = request.user.vendor_profile
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        services = vendor.services.all()
        serializer = ServiceSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)


class VendorServiceCreateView(APIView):
    """POST /api/services/create/ — Vendor adds a new service."""
    permission_classes = [IsAuthenticated, IsVendor]

    def post(self, request):
        try:
            vendor = request.user.vendor_profile
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor profile not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ServiceWriteSerializer(data=request.data)
        if serializer.is_valid():
            service = serializer.save(vendor=vendor)
            try:
                from admin_panel.models import SystemActivity
                SystemActivity.objects.create(
                    activity_type=SystemActivity.ActivityType.SERVICE_ADDED,
                    title='New Service Added',
                    description=f"Service '{service.name}' published by {vendor.business_name}",
                    triggered_by=request.user
                )
            except Exception as e:
                print("Error logging activity:", e)
            return Response(ServiceSerializer(service, context={'request': request}).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VendorServiceUpdateView(APIView):
    """PUT /api/services/{id}/update/ — Vendor updates their service."""
    permission_classes = [IsAuthenticated, IsVendor]

    def put(self, request, pk):
        service = _get_vendor_service(pk, request.user)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ServiceWriteSerializer(service, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(ServiceSerializer(service, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VendorServiceDeleteView(APIView):
    """DELETE /api/services/{id}/delete/ — Vendor deletes their service."""
    permission_classes = [IsAuthenticated, IsVendor]

    def delete(self, request, pk):
        service = _get_vendor_service(pk, request.user)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        service.delete()
        return Response({'message': 'Service deleted.'}, status=status.HTTP_200_OK)


class VendorServiceImageUploadView(APIView):
    """POST /api/services/{id}/images/ — Vendor uploads images for a service."""
    permission_classes = [IsAuthenticated, IsVendor]

    def post(self, request, pk):
        service = _get_vendor_service(pk, request.user)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        images = request.FILES.getlist('images')
        is_cover = request.data.get('is_cover', 'false').lower() == 'true'
        if not images:
            return Response({'error': 'No images provided.'}, status=status.HTTP_400_BAD_REQUEST)
        for i, img in enumerate(images):
            ServiceImage.objects.create(service=service, image=img, is_cover=(is_cover and i == 0))
        return Response({'message': f'{len(images)} image(s) uploaded.'}, status=status.HTTP_201_CREATED)


# ---------------------------------------------------------------------------
# Vendor — availability
# ---------------------------------------------------------------------------

class ServiceAvailabilityView(APIView):
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request, pk):
        service = _get_vendor_service(pk, request.user)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ServiceAvailabilitySerializer(service.unavailable_dates.all(), many=True)
        return Response(serializer.data)

    def post(self, request, pk):
        service = _get_vendor_service(pk, request.user)
        if not service:
            return Response({'error': 'Service not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ServiceAvailabilitySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(service=service)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk, date_id):
        try:
            entry = ServiceAvailability.objects.get(pk=date_id, service__vendor__user=request.user)
        except ServiceAvailability.DoesNotExist:
            return Response({'error': 'Entry not found.'}, status=status.HTTP_404_NOT_FOUND)
        entry.delete()
        return Response({'message': 'Date unblocked.'})


# ---------------------------------------------------------------------------
# Vendor — full analytics page
# ---------------------------------------------------------------------------

class VendorAnalyticsView(APIView):
    """GET /api/services/analytics/ — Full analytics for the Analytics page."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        try:
            vendor = request.user.vendor_profile
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        period = request.query_params.get('period', 'month')
        now = timezone.now()
        since = now - timezone.timedelta(days=7 if period == 'week' else 30)

        service_ids = list(vendor.services.values_list('id', flat=True))
        analytics = ServiceAnalytics.objects.filter(service_id__in=service_ids, created_at__gte=since)

        total_views = analytics.filter(event='VIEW').count()
        total_inquiries = analytics.filter(event='INQUIRY').count()

        from bookings.models import Booking
        from reviews.models import Review

        bookings = Booking.objects.filter(service_id__in=service_ids)
        total_bookings = bookings.count()
        booking_rate = round((total_bookings / total_views * 100), 1) if total_views > 0 else 0

        reviews = Review.objects.filter(service_id__in=service_ids)
        total_reviews = reviews.count()
        avg_rating = round(sum(r.rating for r in reviews) / total_reviews, 1) if total_reviews > 0 else 0.0

        # Chart data — daily views and inquiries
        from django.db.models.functions import TruncDate
        chart_data = analytics.annotate(date=TruncDate('created_at')).values('date', 'event').annotate(
            count=Count('id')
        ).order_by('date')

        chart = {}
        for entry in chart_data:
            d = str(entry['date'])
            if d not in chart:
                chart[d] = {'date': d, 'views': 0, 'inquiries': 0}
            if entry['event'] == 'VIEW':
                chart[d]['views'] = entry['count']
            else:
                chart[d]['inquiries'] = entry['count']

        # Geographic performance — group by location
        geo = bookings.values('service__location').annotate(
            total_views=Count('id'),
            total_inquiries=Count('id')
        ).order_by('-total_views')[:5]

        geographic = [
            {'city': g['service__location'], 'views': g['total_views'], 'inquiries': g['total_inquiries']}
            for g in geo
        ]

        # Top services by bookings
        top_services = vendor.services.annotate(
            booking_count=Count('bookings')
        ).order_by('-booking_count')[:5]

        top = [
            {
                'id': s.id,
                'name': s.name,
                'price': str(s.price),
                'booking_count': s.booking_count,
            }
            for s in top_services
        ]

        from payouts.models import Earning
        total_earnings = Earning.objects.filter(vendor=request.user).aggregate(total=Sum('amount'))['total'] or 0

        return Response({
            'summary': {
                'total_views': total_views,
                'total_inquiries': total_inquiries,
                'total_bookings': total_bookings,
                'total_earnings': total_earnings,
                'booking_rate': booking_rate,
                'average_rating': avg_rating,
                'total_reviews': total_reviews,
            },
            'chart_data': list(chart.values()),
            'geographic_performance': geographic,
            'top_services': top,
        })


# ---------------------------------------------------------------------------
# Public — vendor public profile (Freelancers page)
# ---------------------------------------------------------------------------

class VendorPublicProfileView(APIView):
    """GET /api/services/vendor/{id}/profile/ — Public vendor profile with services and reviews."""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            vendor = VendorProfile.objects.get(pk=pk)
        except VendorProfile.DoesNotExist:
            return Response({'error': 'Vendor not found.'}, status=status.HTTP_404_NOT_FOUND)

        from reviews.models import Review
        services = vendor.services.filter(is_available=True)
        all_reviews = Review.objects.filter(service__in=services).select_related('client').order_by('-created_at')

        total_reviews = all_reviews.count()
        avg_rating = round(sum(r.rating for r in all_reviews) / total_reviews, 1) if total_reviews > 0 else 0.0

        from reviews.serializers import ReviewSerializer
        return Response({
            'id': vendor.id,
            'business_name': vendor.business_name,
            'business_category': vendor.business_category,
            'owner_name': vendor.owner_name,
            'description': vendor.business_description,
            'location': vendor.location,
            'portfolio': vendor.portfolio,
            'verification_status': vendor.verification_status,
            'average_rating': avg_rating,
            'total_reviews': total_reviews,
            'services': ServiceCardSerializer(services, many=True, context={'request': request}).data,
            'reviews': ReviewSerializer(all_reviews[:10], many=True).data,
        })


class VendorBrowseView(APIView):
    """GET /api/services/vendors/ — Browse all vendors (Freelancers page)."""
    permission_classes = [AllowAny]

    def get(self, request):
        vendors = VendorProfile.objects.filter(
            verification_status='VERIFIED'
        ).select_related('user')

        search = request.query_params.get('search', '').strip()
        if search:
            vendors = vendors.filter(
                Q(business_name__icontains=search) |
                Q(owner_name__icontains=search) |
                Q(business_description__icontains=search)
            )

        category = request.query_params.get('category', '').strip()
        if category:
            vendors = vendors.filter(business_category=category.upper())

        location = request.query_params.get('location', '').strip()
        if location:
            vendors = vendors.filter(location__icontains=location)

        from reviews.models import Review
        result = []
        for vendor in vendors:
            services = vendor.services.filter(is_available=True)
            all_reviews = Review.objects.filter(service__in=services)
            total_reviews = all_reviews.count()
            avg_rating = round(sum(r.rating for r in all_reviews) / total_reviews, 1) if total_reviews > 0 else 0.0
            min_price = services.order_by('price').values_list('price', flat=True).first()
            result.append({
                'id': vendor.id,
                'business_name': vendor.business_name,
                'business_category': vendor.business_category,
                'owner_name': vendor.owner_name,
                'location': vendor.location,
                'average_rating': avg_rating,
                'total_reviews': total_reviews,
                'min_price': str(min_price) if min_price else None,
            })

        return Response(result)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_service(pk):
    try:
        return Service.objects.get(pk=pk)
    except Service.DoesNotExist:
        return None


def _get_vendor_service(pk, user):
    try:
        return Service.objects.get(pk=pk, vendor__user=user)
    except Service.DoesNotExist:
        return None
