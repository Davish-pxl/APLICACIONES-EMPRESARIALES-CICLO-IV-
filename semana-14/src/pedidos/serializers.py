from rest_framework import serializers

from .models import DetallePedido, Pago, Pedido


class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.ReadOnlyField(source='producto.nombre')

    class Meta:
        model = DetallePedido
        fields = ['id', 'producto', 'producto_nombre', 'cantidad', 'precio_unitario']


class PagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pago
        fields = ['id', 'monto', 'metodo', 'referencia', 'fecha']


class PedidoSerializer(serializers.ModelSerializer):
    # Incluye las líneas y los pagos del pedido (solo lectura)
    detalles = DetallePedidoSerializer(many=True, read_only=True)
    pagos = PagoSerializer(many=True, read_only=True)

    class Meta:
        model = Pedido
        fields = ['id', 'cliente', 'fecha', 'estado', 'total', 'detalles', 'pagos']