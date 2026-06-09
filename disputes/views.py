from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUserRole
from .models import Dispute
from .serializers import DisputeSerializer


class DisputeCreateView(APIView):
    """POST /api/disputes/ — Client or vendor raises a dispute."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = DisputeSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DisputeListView(APIView):
    """GET /api/disputes/ — User's own disputes or admin sees all."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == 'ADMIN':
            disputes = Dispute.objects.all().select_related('raised_by', 'booking__service')
        else:
            disputes = Dispute.objects.filter(raised_by=request.user)
        serializer = DisputeSerializer(disputes, many=True)
        return Response(serializer.data)


class DisputeResolveView(APIView):
    """PATCH /api/disputes/{id}/resolve/ — Admin resolves a dispute."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            dispute = Dispute.objects.get(pk=pk)
        except Dispute.DoesNotExist:
            return Response({'error': 'Dispute not found.'}, status=status.HTTP_404_NOT_FOUND)
        dispute.status = Dispute.Status.RESOLVED
        dispute.resolved_by = request.user
        dispute.resolution_note = request.data.get('resolution_note', '')
        dispute.save()
        from admin_panel.models import SystemActivity
        SystemActivity.objects.create(
            activity_type='DISPUTE_RESOLVED',
            title='Dispute Resolved',
            description=f'Dispute #{dispute.id} resolved by {request.user.get_full_name()}',
            triggered_by=request.user,
        )
        return Response({'message': 'Dispute resolved.'})


class DisputeUpdateStatusView(APIView):
    """PATCH /api/disputes/{id}/status/ — Admin updates dispute status."""
    permission_classes = [IsAuthenticated, IsAdminUserRole]

    def patch(self, request, pk):
        try:
            dispute = Dispute.objects.get(pk=pk)
        except Dispute.DoesNotExist:
            return Response({'error': 'Dispute not found.'}, status=status.HTTP_404_NOT_FOUND)
        new_status = request.data.get('status')
        if new_status not in [s[0] for s in Dispute.Status.choices]:
            return Response({'error': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)
        dispute.status = new_status
        dispute.save()
        return Response(DisputeSerializer(dispute).data)
