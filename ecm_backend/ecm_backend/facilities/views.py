from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend

from core.permissions import IsAdminOrReadOnly
from .models import Facility
from .serializers import FacilitySerializer


class FacilityViewSet(viewsets.ModelViewSet):
    """
    /api/facilities/            GET (list, all roles) | POST (admin only)
    /api/facilities/{id}/       GET | PUT | PATCH | DELETE (admin only for writes)

    Supports:
      - filtering:  ?facility_type=factory&is_active=true
      - search:     ?search=warehouse
      - ordering:   ?ordering=name or ?ordering=-created_at
    """
    queryset = Facility.objects.all()
    serializer_class = FacilitySerializer
    permission_classes = [IsAdminOrReadOnly]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["facility_type", "is_active", "city", "country"]
    search_fields = ["name", "code", "location", "city"]
    ordering_fields = ["name", "created_at", "code"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
