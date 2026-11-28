# Semana 13 — Diseño y estructura de la aplicación de comercio electrónico (Utilería)

**Repositorio:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV->
**Carpeta:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV-/tree/main/semana-13>

Esta semana no se programan modelos nuevos: se diseña la aplicación Utilería (módulos, requisitos, reglas, arquitectura y rutas) y se crea su estructura inicial en Django y React. Los modelos completos y la API se escriben en la Semana 14.

## Tipo de comercio y canales

- **Tipo:** B2C. La utilería vende productos a clientes finales; las compras a proveedores son una relación B2B aparte.
- **Canales:** web (panel en React). El móvil y las redes sociales podrían usar la misma API de Django, porque son canales y no tipos de comercio.

## Roles

| Rol | Qué puede hacer | Pantalla que usa |
|---|---|---|
| Visitante | Ver el catálogo | Productos |
| Cliente | Ver el catálogo y consultar sus pedidos | Productos, Pedidos |
| Administrador | Gestionar productos, categorías, clientes, pedidos y comprobantes | Panel completo |

## Mapa de módulos

| Módulo | App de Django | Estado |
|---|---|---|
| Catálogo (productos, categorías, ficha técnica, ubicación) | `catalogo` | Construido (API y React hasta la S12) |
| Clientes (cliente y perfil) | `clientes` | Solo modelos; falta API y pantalla |
| Pedidos (pedido y detalle) | `pedidos` | API de lectura; falta crear pedidos |
| Pagos (comprobante de pago) | `pedidos` | Solo modelo |
| Carrito | — (React) | Práctica S11, sin conexión a la API |
| Usuarios, roles y seguridad | `core` | Pendiente |

## Requisitos

**Funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-01 | Listar, crear, editar y eliminar productos | Alta | Cada operación responde con el código HTTP correcto y la lista se actualiza |
| RF-02 | Clasificar los productos por categoría | Alta | Un producto no se guarda sin una categoría válida |
| RF-03 | Registrar un pedido con uno o más detalles | Alta | El pedido guarda cliente, fecha, estado y cada detalle |
| RF-04 | Descontar el stock al confirmar un pedido | Alta | El stock baja exactamente en la cantidad pedida |
| RF-05 | Emitir un comprobante de pago por pedido | Media | Cada pedido tiene a lo sumo un comprobante con su monto total |

**No funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RNF-01 | El listado de productos responde en menos de 2 segundos con 500 registros | Media | Se mide en el navegador (pestaña Network) |
| RNF-02 | Solo un administrador puede modificar datos | Alta | Una petición de modificación sin credenciales responde 401 o 403 |
| RNF-03 | El panel se ve bien en pantallas de 360 px o más | Baja | Sin desplazamiento horizontal al probar a 360 px |

## Reglas de negocio

| Regla | Dónde se aplica | Error que evita |
|---|---|---|
| El precio de un producto debe ser mayor que cero | Django (serializer) | Productos gratis o con precio negativo |
| El stock no puede quedar negativo | Django | Vender más de lo que hay; React solo avisa |
| El precio de cada detalle se lee de la base de datos | Django | Que el navegador envíe un precio manipulado |
| El dinero se guarda con `Decimal`, no con `float` | Django (modelos) | Errores de redondeo en totales |
| Un pedido debe tener al menos un detalle | Django | Pedidos vacíos |

## Arquitectura y flujo principal

```text
Usuario (administrador)
→ Pantalla de React (pages y components)
→ Axios (api.js)
→ Django: URL → Router → ViewSet de la app correspondiente
→ Serializer (valida y convierte a JSON) → ORM → base de datos
→ Response (JSON y código de estado)
→ React vuelve a dibujar la pantalla
```

**Operación principal: registrar un pedido**

1. React: el administrador elige cliente y productos y envía la solicitud con Axios.
2. Django: valida que haya al menos un detalle, lee el precio de cada producto y comprueba el stock.
3. Django: crea el pedido y sus detalles, descuenta el stock y responde con el pedido en JSON.
4. React: muestra el pedido creado o el mensaje del error 400.

**Entidades previstas para la Semana 14**

- Principal: `Pedido`.
- Detalle: `DetallePedido`.
- Otras: `Producto`, `Categoria`, `Cliente`, `ComprobantePago`.

## Estructura de carpetas

```text
semana-13/
├── src/                      (Django)
│   ├── config/
│   ├── core/                 (base)
│   ├── catalogo/
│   ├── clientes/
│   ├── pedidos/
│   ├── reservas/
│   ├── utileria/
│   └── manage.py
└── frontend/                 (React + Vite)
    └── src/
        ├── api.js            (instancia de Axios)
        ├── components/       (piezas reutilizables)
        └── pages/            (una pantalla por recurso)
```

## Mapa de rutas

| Recurso | Ruta de la API (Django) | Ruta de React |
|---|---|---|
| Productos | `/api/productos/` | `/productos` |
| Categorías | `/api/categorias/` | `/categorias` |
| Pedidos | `/api/pedidos/` | `/pedidos` |
| Clientes | `/api/clientes/` (Semana 14) | `/clientes` |
| Comprobantes | `/api/comprobantes/` (Semana 14) | `/comprobantes` |

## Cómo ejecutar

```powershell
cd semana-13\src
python manage.py check
python manage.py runserver
```

```powershell
cd semana-13\frontend
npm install
npm run lint
npm run build
```