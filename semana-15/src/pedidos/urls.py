from django.urls import path

from . import api_views

urlpatterns = [
    path('', api_views.PedidoViewSet.as_view({'get': 'list'}), name='pedido-list'),
    path('<int:pk>/', api_views.PedidoViewSet.as_view({'get': 'retrieve'}), name='pedido-detail'),
    path('crear/', api_views.crear_pedido, name='crear-pedido'),
    path('<int:pk>/pagar/', api_views.confirmar_pago, name='confirmar-pago'),
]