from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient
from .models import Review
from .serializers import ReviewSerializer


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
