import uuid
from decimal import Decimal

from django.db import transaction
from django.db.models import F
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import viewsets

from catalogo.models import Producto

from .models import Cliente, DetallePedido, Pago, Pedido
from .serializers import PedidoAltaSerializer, PedidoSerializer


class PedidoViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PedidoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        pedidos = Pedido.objects.select_related('cliente').prefetch_related('detalles', 'pagos')

        if self.request.user.is_staff or self.request.user.is_superuser:
            return pedidos

        return pedidos.filter(cliente__usuario=self.request.user)


class StockInsuficiente(Exception):
    """Se lanza dentro de la transacción para deshacer todos los cambios."""


@api_view(['POST']) 
def crear_pedido(request):
    if request.user.is_staff or request.user.is_superuser:
        try:
            cliente = Cliente.objects.get(pk=request.data.get('cliente'))
        except (Cliente.DoesNotExist, ValueError, TypeError):
            return Response({'cliente': 'El cliente no existe.'},
                            status=status.HTTP_400_BAD_REQUEST)
    else:
        try:
            cliente = Cliente.objects.get(usuario=request.user)
        except Cliente.DoesNotExist:
            return Response({'cliente': 'El usuario no tiene un cliente asociado.'},
                            status=status.HTTP_400_BAD_REQUEST)

    serializer = PedidoAltaSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        # atomic: si algo falla dentro, se deshace TODO (pedido, detalles y stock)
        with transaction.atomic():
            pedido = Pedido.objects.create(cliente=cliente)
            total = Decimal('0')

            for item in serializer.validated_data['items']:
                cantidad = item['cantidad']
                producto = Producto.objects.select_for_update().get(pk=item['producto'].pk)

                if not producto.activo:
                    raise StockInsuficiente('El producto no está activo.')
                if cantidad > producto.stock:
                    raise StockInsuficiente(f'Stock insuficiente para {producto.nombre}.')

                # F() descuenta el stock en la base de datos en una sola operación;
                # stock__gte evita que quede negativo si dos compras llegan a la vez.
                actualizados = Producto.objects.filter(
                    pk=producto.pk, stock__gte=cantidad
                ).update(stock=F('stock') - cantidad)
                if actualizados == 0:
                    raise StockInsuficiente(f'Stock insuficiente para {producto.nombre}.')

                # El precio se lee de la base de datos, nunca del navegador
                DetallePedido.objects.create(
                    pedido=pedido,
                    producto=producto,
                    cantidad=cantidad,
                    precio_unitario=producto.precio,
                )
                total += producto.precio * cantidad

            # El total lo calcula el servidor
            pedido.total = total
            pedido.save()
    except StockInsuficiente as error:
        return Response({'error': str(error)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(PedidoSerializer(pedido).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def confirmar_pago(request, pk):
    # Pago simulado: no se usa pasarela real (eso es la Semana 16)
    try:
        pedido = Pedido.objects.get(pk=pk)
    except Pedido.DoesNotExist:
        return Response({'error': 'El pedido no existe.'}, status=status.HTTP_404_NOT_FOUND)

    if pedido.estado != Pedido.Estado.PENDIENTE:
        return Response({'error': 'Solo se puede pagar un pedido pendiente.'},
                        status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        Pago.objects.create(
            pedido=pedido,
            monto=pedido.total,
            metodo=Pago.Metodo.SIMULADO,
            referencia=f'SIM-{uuid.uuid4().hex[:10].upper()}',
        )
        pedido.estado = Pedido.Estado.PAGADO
        pedido.save()

    return Response(PedidoSerializer(pedido).data, status=status.HTTP_200_OK)