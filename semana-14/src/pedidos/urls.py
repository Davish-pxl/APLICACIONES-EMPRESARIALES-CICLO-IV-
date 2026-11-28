from django.urls import path

from . import api_views

urlpatterns = [
    path('crear/', api_views.crear_pedido, name='crear-pedido'),
    path('<int:pk>/pagar/', api_views.confirmar_pago, name='confirmar-pago'),
]