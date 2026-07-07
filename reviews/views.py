from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient, IsVendor
from .models import Review
from .serializers import ReviewSerializer, VendorReviewSerializer, MyReviewSerializer


class ReviewListView(APIView):
    """GET /api/reviews/?service={id} — List reviews for a service."""
    permission_classes = []

    def get(self, request):
        service_id = request.query_params.get('service')
        if not service_id:
            return Response({'error': 'service query param is required.'}, status=status.HTTP_400_BAD_REQUEST)

        reviews = Review.objects.filter(service_id=service_id)
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)


class ReviewCreateView(APIView):
    """POST /api/reviews/ — Create a review (client only)."""
    permission_classes = [IsAuthenticated, IsClient]

    def post(self, request):
        serializer = ReviewSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VendorReviewListView(APIView):
    """GET /api/reviews/vendor/ — All reviews across the vendor's services, with aggregates."""
    permission_classes = [IsAuthenticated, IsVendor]

    def get(self, request):
        reviews = Review.objects.filter(service__vendor__user=request.user).select_related('client', 'service').order_by('-created_at')

        total_reviews = reviews.count()
        average_rating = round(sum(r.rating for r in reviews) / total_reviews, 1) if total_reviews > 0 else 0.0
        rating_histogram = {str(i): reviews.filter(rating=i).count() for i in range(1, 6)}

        page = int(request.query_params.get('page', 1))
        page_size = 10
        start = (page - 1) * page_size
        page_reviews = reviews[start:start + page_size]

        return Response({
            'average_rating': average_rating,
            'total_reviews': total_reviews,
            'rating_histogram': rating_histogram,
            'results': VendorReviewSerializer(page_reviews, many=True).data,
            'page': page,
            'has_more': total_reviews > start + page_size,
        })


class MyReviewListView(APIView):
    """GET /api/reviews/mine/ — Reviews the logged-in client has written."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        reviews = Review.objects.filter(client=request.user).select_related('service').order_by('-created_at')
        return Response(MyReviewSerializer(reviews, many=True).data)
