from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient
from services.models import Service
from services.serializers import ServiceCardSerializer
from .models import CartItem, WeddingPlan
from .serializers import CartItemSerializer, WeddingPlanSerializer


# ---------------------------------------------------------------------------
# Wedding Plan
# ---------------------------------------------------------------------------

class WeddingPlanCreateView(APIView):
    """POST /api/wedding/plan/ — Client submits a wedding plan and gets matched vendors."""
    permission_classes = [IsAuthenticated, IsClient]

    def post(self, request):
        serializer = WeddingPlanSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        plan = serializer.save()

        # Find matching services based on plan criteria
        services = Service.objects.filter(is_available=True).select_related('vendor')

        # Filter by location
        if plan.location:
            services = services.filter(location__icontains=plan.location)

        # Filter by budget
        if plan.budget_min:
            services = services.filter(price__gte=plan.budget_min)
        if plan.budget_max:
            services = services.filter(price__lte=plan.budget_max)

        # Filter by guest count capacity
        services = services.filter(
            Q(max_guests__isnull=True) | Q(max_guests__gte=plan.guest_count)
        ).filter(
            Q(min_guests__isnull=True) | Q(min_guests__lte=plan.guest_count)
        )

        # Filter by service type/category
        if plan.service_type and plan.service_type.upper() != 'ALL WEDDING SERVICES':
            services = services.filter(category__icontains=plan.service_type)

        matched = ServiceCardSerializer(services[:20], many=True, context={'request': request})

        return Response({
            'plan': serializer.data,
            'matched_vendors': matched.data,
        }, status=status.HTTP_201_CREATED)


class WeddingPlanListView(APIView):
    """GET /api/wedding/plans/ — Client lists their saved wedding plans."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        plans = WeddingPlan.objects.filter(client=request.user)
        serializer = WeddingPlanSerializer(plans, many=True)
        return Response(serializer.data)


class WeddingPlanDeleteView(APIView):
    """DELETE /api/wedding/plans/{id}/ — Client deletes a wedding plan."""
    permission_classes = [IsAuthenticated, IsClient]

    def delete(self, request, pk):
        try:
            plan = WeddingPlan.objects.get(pk=pk, client=request.user)
        except WeddingPlan.DoesNotExist:
            return Response({'error': 'Plan not found.'}, status=status.HTTP_404_NOT_FOUND)
        plan.delete()
        return Response({'message': 'Wedding plan deleted.'})


# ---------------------------------------------------------------------------
# Vendor Search (enhanced — used by "Find Services" tab)
# ---------------------------------------------------------------------------

class VendorSearchView(APIView):
    """
    GET /api/wedding/search/ — Enhanced search with budget and guest count filters.
    Query params: search, category, location, min_price, max_price, guests
    """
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

        min_price = request.query_params.get('min_price', '').strip()
        if min_price:
            services = services.filter(price__gte=min_price)

        max_price = request.query_params.get('max_price', '').strip()
        if max_price:
            services = services.filter(price__lte=max_price)

        guests = request.query_params.get('guests', '').strip()
        if guests:
            try:
                guest_count = int(guests)
                services = services.filter(
                    Q(max_guests__isnull=True) | Q(max_guests__gte=guest_count)
                ).filter(
                    Q(min_guests__isnull=True) | Q(min_guests__lte=guest_count)
                )
            except ValueError:
                pass

        serializer = ServiceCardSerializer(services, many=True, context={'request': request})
        return Response(serializer.data)


# ---------------------------------------------------------------------------
# Cart
# ---------------------------------------------------------------------------

class CartListView(APIView):
    """GET /api/wedding/cart/ — List client's cart items."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        items = CartItem.objects.filter(client=request.user).select_related('service')
        serializer = CartItemSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)


class CartAddView(APIView):
    """POST /api/wedding/cart/ — Add a service to the cart."""
    permission_classes = [IsAuthenticated, IsClient]

    def post(self, request):
        serializer = CartItemSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CartRemoveView(APIView):
    """DELETE /api/wedding/cart/{id}/ — Remove a service from the cart."""
    permission_classes = [IsAuthenticated, IsClient]

    def delete(self, request, pk):
        try:
            item = CartItem.objects.get(pk=pk, client=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return Response({'message': 'Removed from cart.'})


class CartCountView(APIView):
    """GET /api/wedding/cart/count/ — Get cart item count for cart icon badge."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        count = CartItem.objects.filter(client=request.user).count()
        return Response({'cart_count': count})
