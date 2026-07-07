from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import ServiceCategory, Testimonial, FeaturedService
from .serializers import (
    ServiceCategorySerializer, TestimonialSerializer,
    NewsletterSubscriberSerializer, FeaturedServiceSerializer,
)


class LandingPageView(APIView):
    """Single endpoint returning all landing page data for React."""

    def get(self, request):
        categories = ServiceCategory.objects.filter(is_active=True)
        testimonials = Testimonial.objects.filter(is_active=True).order_by("-created_at")
        featured = FeaturedService.objects.filter(is_active=True)[:4]
        return Response({
            "service_categories": ServiceCategorySerializer(categories, many=True, context={"request": request}).data,
            "featured_services": FeaturedServiceSerializer(featured, many=True, context={"request": request}).data,
            "testimonials": TestimonialSerializer(testimonials, many=True, context={"request": request}).data,
        })


class ServiceSearchView(APIView):
    """Search services by keyword — powers the search bar in the landing page."""

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"results": []})
        results = FeaturedService.objects.filter(
            is_active=True
        ).filter(
            Q(title__icontains=query) |
            Q(location__icontains=query) |
            Q(category__name__icontains=query)
        )
        return Response({"results": FeaturedServiceSerializer(results, many=True, context={"request": request}).data})


class TestimonialListView(generics.ListAPIView):
    queryset = Testimonial.objects.filter(is_active=True).order_by("-created_at")
    serializer_class = TestimonialSerializer


class NewsletterSubscribeView(generics.CreateAPIView):
    serializer_class = NewsletterSubscriberSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Subscribed successfully."}, status=status.HTTP_201_CREATED)
        if "email" in serializer.errors and "unique" in str(serializer.errors["email"]):
            return Response({"message": "Already subscribed."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
