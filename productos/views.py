
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Producto
from .serializers import ProductoSerializer


class ProductoViewSet(viewsets.ModelViewSet):

    serializer_class = ProductoSerializer

    permission_classes = [
        IsAuthenticated,
    ]

    def get_queryset(self):

        return Producto.objects.filter(
            owner=self.request.user
        ).order_by("-creado")

    def perform_create(self, serializer):

        serializer.save(
            owner=self.request.user
        )
