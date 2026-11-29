from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from catalogo.api_views import ProductoViewSet

# El router crea automáticamente las rutas del ViewSet (listar, crear, ver, editar, borrar)
router = DefaultRouter()
router.register('productos', ProductoViewSet, basename='producto')

urlpatterns = [
    path('admin/', admin.site.urls),
    
    path('api/login/', obtain_auth_token, name='api-token-auth'),
    path('', include('core.urls')),
    path('reservas/', include('reservas.urls')),
    path('utileria/', include('utileria.urls')),
    path('api/', include(router.urls)),              # /api/ y /api/productos/ (catalogo)
    path('api/pedidos/', include('pedidos.urls')),   # /api/pedidos/crear/ y /api/pedidos/<id>/pagar/
    path('api/', include('utileria.urls_api')),      # rutas anteriores (categorias, pedidos...)
]