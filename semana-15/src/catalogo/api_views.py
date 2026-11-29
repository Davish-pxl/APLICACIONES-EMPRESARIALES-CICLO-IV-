from rest_framework import viewsets
from rest_framework.filters import SearchFilter
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Producto
from .serializers import ProductoSerializer


# ModelViewSet trae listar, crear, ver, editar y borrar ya hechos.
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()          # qué registros expone
    serializer_class = ProductoSerializer      # qué serializer usa para validar y convertir
    filter_backends = [SearchFilter]           # activa la búsqueda con ?search=
    search_fields = ['nombre']                 # campos donde busca: /api/productos/?search=cuaderno

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [AllowAny()]
        return [IsAdminUser()]