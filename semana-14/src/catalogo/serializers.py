from rest_framework import serializers

from .models import Producto


# El serializer convierte el modelo Producto a JSON (y el JSON recibido a Producto),
# y valida los datos antes de guardarlos.
class ProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto  # modelo que serializa
        # campos que aparecen en el JSON
        fields = ['id', 'nombre', 'precio', 'stock', 'activo', 'categoria']

    # DRF llama automáticamente a validate_<campo> al recibir datos.
    # Regla de negocio: el precio debe ser mayor que cero.
    def validate_precio(self, value):
        if value <= 0:
            raise serializers.ValidationError('El precio debe ser mayor que cero.')
        return value