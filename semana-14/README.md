# Semana 14 — Componentes de una aplicación de comercio electrónico (Utilería)

**Repositorio:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV->
**Carpeta:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV-/tree/main/semana-14>

Continuación de la Semana 13. La estructura vacía (apps de Django, carpetas de React y mapa de rutas) se llena con los componentes: los modelos y las migraciones crean las tablas, los serializers y los ViewSets atienden las solicitudes, el router publica las rutas de la API y React muestra los datos. Además se registra un pedido con reglas de negocio y un pago simulado.

## Componentes y tecnología

| Componente | Tecnología del curso | Responsabilidad |
|---|---|---|
| Base de datos | SQLite + ORM de Django (`models.py` y migraciones) | Guarda productos, categorías, clientes, pedidos y pagos |
| Rutas | `DefaultRouter` y `config/urls.py` (Django); rutas con hash en React (`#/catalogo-api`) | Dicen qué código atiende cada dirección |
| Controladores | `ViewSet` y `@api_view` de DRF (`api_views.py`) + serializers | Reciben la solicitud, validan, usan el modelo y devuelven JSON con código de estado |
| Vistas | React (`pages` y `components`) con Axios (`api.js`) | Muestran los datos y envían las acciones del usuario |
| Módulo de pago | Modelo `Pago` + vista `confirmar_pago` (simulado); pasarela real en la Semana 16 | Registra el pago y cambia el pedido a PAGADO sin guardar datos de tarjeta |

## Flujo de una solicitud

```text
Usuario (abre la pantalla)
→ Vista de React (useEffect)
→ Axios (api.get)
→ Ruta: router.register → ViewSet (controlador)
→ Serializer (valida y convierte a JSON) → Modelo → SQLite
→ Response (JSON y código de estado)
→ React vuelve a dibujar la pantalla
```

## Modelos

**App `catalogo`**: `Categoria` (nombre) y `Producto` (nombre, precio `DecimalField`, stock `PositiveIntegerField`, activo, categoría).

**App `pedidos`**: `Cliente`, `Pedido` (estado con `choices`, total `DecimalField`), `DetallePedido` y `Pago` (monto `DecimalField`, método con `choices`, referencia).

| Relación | `on_delete` | Motivo |
|---|---|---|
| Producto → Categoria | `PROTECT` | No se borra una categoría que tiene productos |
| DetallePedido → Producto | `PROTECT` | No se borra un producto ya vendido (se desactiva con `activo=False`) |
| DetallePedido → Pedido | `CASCADE` | Un detalle no existe sin su pedido |
| Pedido → Cliente | `PROTECT` | Los pedidos son historial de ventas |
| Pago → Pedido | `PROTECT` | Un pago es dinero registrado |

## API

| Método | Ruta | Acción |
|---|---|---|
| GET | `/api/productos/` | Lista los productos (admite `?search=`) |
| POST | `/api/productos/` | Crea un producto (el precio debe ser mayor que cero) |
| GET | `/api/productos/{id}/` | Muestra un producto |
| PUT / PATCH | `/api/productos/{id}/` | Edita un producto |
| DELETE | `/api/productos/{id}/` | Elimina un producto |
| POST | `/api/pedidos/crear/` | Registra un pedido con sus detalles |
| POST | `/api/pedidos/{id}/pagar/` | Registra el pago simulado y pasa el pedido a PAGADO |

Las rutas de la Semana 13 (`/api/categorias/`, `/api/pedidos/`) siguen funcionando porque `utileria.urls_api` se incluye después del router de `catalogo`.

## Registro de un pedido

`POST /api/pedidos/crear/`

```json
{"cliente": 1, "items": [{"producto": 1, "cantidad": 2}, {"producto": 2, "cantidad": 1}]}
```

Reglas de negocio aplicadas en Django:

- Todo ocurre dentro de `transaction.atomic()`: si algo falla, se deshace el pedido, los detalles y el stock.
- El stock se descuenta con `F('stock') - cantidad` y la condición `stock__gte`, así nunca queda negativo.
- El precio de cada detalle se lee de la base de datos y el total lo calcula el servidor.
- Un pedido necesita al menos un producto activo con cantidad mayor que cero.

| Caso | Resultado |
|---|---|
| Stock suficiente | `201 Created`, pedido `PENDIENTE` con su total y el stock descontado |
| Stock insuficiente | `400 Bad Request`, sin pedido nuevo y con el stock sin cambios |
| Pago de un pedido pendiente | `200 OK`, estado `PAGADO` y un `Pago` simulado |
| Pago de un pedido ya pagado | `400 Bad Request` |

## Flujo del pago electrónico (se implementa en la Semana 16)

1. El cliente confirma la compra y Django crea el pedido `PENDIENTE`.
2. El cliente escribe su tarjeta solo en el formulario de la pasarela.
3. La pasarela devuelve un token de un solo uso.
4. React envía el token a Django (nunca la tarjeta).
5. Django confirma el cobro con la pasarela.
6. El pedido pasa a PAGADO y se registra el `Pago`.

**Se guarda:** pedido, detalles, monto, método y referencia del pago. **Nunca se guarda:** número de tarjeta, CVV, fecha de vencimiento ni claves.

## Pantalla de React

`frontend/src/pages/ProductosPage.jsx` pide los productos con `api.get('/productos/')` dentro de `useEffect`, los dibuja con `map()` y `key`, y está disponible en el menú como **Catálogo (API)** (`#/catalogo-api`). CORS permite los orígenes `http://localhost:5173` y `http://127.0.0.1:5173`.

## Estructura de carpetas

```text
semana-14/
├── src/                      (Django)
│   ├── config/               (settings.py y urls.py con el DefaultRouter)
│   ├── catalogo/             (models.py, serializers.py, api_views.py)
│   ├── pedidos/              (models.py, serializers.py, api_views.py, urls.py)
│   ├── utileria/, core/, clientes/, pagos/, reservas/
│   └── manage.py
└── frontend/                 (React + Vite)
    └── src/
        ├── api.js            (instancia de Axios)
        ├── components/
        └── pages/            (ProductosPage.jsx)
```

## Cómo ejecutar

```powershell
cd semana-14\src
python manage.py migrate
python manage.py runserver
```

```powershell
cd semana-14\frontend
npm install
npm run dev
npm run lint
npm run build
```