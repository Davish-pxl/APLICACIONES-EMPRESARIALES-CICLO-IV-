from django.conf import settings
from django.db import models

# Cada línea del pedido apunta a un producto de la app catalogo
from catalogo.models import Producto


# Tabla pedidos_cliente: quien hace las compras
class Cliente(models.Model):
    nombre = models.CharField(max_length=100)
    telefono = models.CharField(max_length=15, blank=True)
    email = models.EmailField(blank=True)
    usuario = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='cliente_pedidos',
        null=True,
        blank=True,
    )

    def __str__(self):
        return self.nombre


# Tabla pedidos_pedido: cabecera de la compra
class Pedido(models.Model):
    # choices: lista cerrada de estados permitidos (valor guardado, texto legible)
    class Estado(models.TextChoices):
        PENDIENTE = 'PENDIENTE', 'Pendiente'
        PAGADO = 'PAGADO', 'Pagado'
        ENVIADO = 'ENVIADO', 'Enviado'
        CANCELADO = 'CANCELADO', 'Cancelado'

    # PROTECT: no deja borrar un cliente que tiene pedidos
    cliente = models.ForeignKey(Cliente, on_delete=models.PROTECT, related_name='pedidos')
    fecha = models.DateTimeField(auto_now_add=True)
    # Solo acepta uno de los estados de arriba; empieza en PENDIENTE
    estado = models.CharField(max_length=10, choices=Estado.choices, default=Estado.PENDIENTE)
    # Dinero con DecimalField (no float)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return f"Pedido #{self.id} - {self.estado}"


# Tabla pedidos_detallepedido: cada línea del pedido
class DetallePedido(models.Model):
    # CASCADE: si se borra el pedido, se borran sus líneas
    pedido = models.ForeignKey(Pedido, on_delete=models.CASCADE, related_name='detalles')
    # PROTECT: no deja borrar un producto que ya se vendió
    producto = models.ForeignKey(Producto, on_delete=models.PROTECT, related_name='detalles')
    cantidad = models.PositiveIntegerField()
    # Precio al momento de la compra (DecimalField)
    precio_unitario = models.DecimalField(max_digits=8, decimal_places=2)

    def __str__(self):
        return f"{self.cantidad} x {self.producto.nombre}"


# Tabla pedidos_pago: registro del pago de un pedido
class Pago(models.Model):
    class Metodo(models.TextChoices):
        TARJETA = 'TARJETA', 'Tarjeta'                      
        YAPE = 'YAPE', 'Yape'
        SIMULADO = 'SIMULADO', 'Simulado'

    # PROTECT: un pago es dinero registrado, no se borra con el pedido
    pedido = models.ForeignKey(Pedido, on_delete=models.PROTECT, related_name='pagos')
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    metodo = models.CharField(max_length=10, choices=Metodo.choices, default=Metodo.SIMULADO)
    # Código de confirmación de la pasarela; nunca el número de tarjeta
    referencia = models.CharField(max_length=100, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Pago de S/ {self.monto} - Pedido #{self.pedido_id}"