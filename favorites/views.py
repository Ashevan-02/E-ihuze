from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsClient
from .models import Favorite
from .serializers import FavoriteSerializer


class FavoriteListView(APIView):
    """GET /api/favorites/ — List client's favorites."""
    permission_classes = [IsAuthenticated, IsClient]

    def get(self, request):
        favorites = Favorite.objects.filter(client=request.user).select_related('service')
        serializer = FavoriteSerializer(favorites, many=True, context={'request': request})
        return Response(serializer.data)


class FavoriteAddView(APIView):
    """POST /api/favorites/ — Add a service to favorites."""
    permission_classes = [IsAuthenticated, IsClient]

    def post(self, request):
        serializer = FavoriteSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FavoriteRemoveView(APIView):
    """DELETE /api/favorites/{id}/ — Remove a service from favorites."""
    permission_classes = [IsAuthenticated, IsClient]

    def delete(self, request, pk):
        try:
            favorite = Favorite.objects.get(pk=pk, client=request.user)
        except Favorite.DoesNotExist:
            return Response({'error': 'Favorite not found.'}, status=status.HTTP_404_NOT_FOUND)
        favorite.delete()
        return Response({'message': 'Removed from favorites.'}, status=status.HTTP_200_OK)
