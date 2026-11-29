from rest_framework import serializers
from catalogo.models import Producto

from .models import DetallePedido, Pago, Pedido


class PedidoItemAltaSerializer(serializers.Serializer):
    producto = serializers.PrimaryKeyRelatedField(queryset=Producto.objects.all())
    cantidad = serializers.IntegerField(min_value=1, max_value=20)

    def validate_producto(self, producto):
        if not producto.activo:
            raise serializers.ValidationError("El producto no está activo.")
        if producto.stock < 1:
            raise serializers.ValidationError("El producto no tiene stock disponible.")
        return producto


class PedidoAltaSerializer(serializers.Serializer):
    items = PedidoItemAltaSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Debe incluir al menos un producto.")

        for item in items:
            producto = item['producto']
            cantidad = item['cantidad'] 
            if cantidad > producto.stock:
                raise serializers.ValidationError(
                    f"Stock insuficiente para {producto.nombre}. Stock disponible: {producto.stock}.")
        return items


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