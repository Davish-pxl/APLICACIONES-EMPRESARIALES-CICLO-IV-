# Semana 13 — Aplicaciones de comercio electrónico (diseño y estructura)

**Repositorio:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV->
**Carpeta:** <https://github.com/Davish-pxl/APLICACIONES-EMPRESARIALES-CICLO-IV-/tree/main/semana-13>

En esta semana se diseña la aplicación antes de seguir programando: tipo de comercio, módulos, roles, requisitos, reglas de negocio, arquitectura, estructura de carpetas y mapa de rutas. Los modelos completos se escriben en la Semana 14.

| Parte | Proyecto | Carpeta |
|---|---|---|
| 1 | **Utilería** (útiles escolares y de oficina), continuación de la Semana 12 | `src` (Django) y `frontend` (React) |
| 2 | Proyecto integrador **Chamba PE** (servicios bajo demanda) | `integrador` (Django) e `integrador/frontend` (React) |

`integrador/` es una **copia** del repositorio del equipo (`chamba_admin_frontend`, último commit `3a373b5`, PR #37). Los cambios de este laboratorio se hicieron solo en la copia; el proyecto original no se modificó.

Las salidas de los comandos y las capturas están en [`capturas/`](capturas).

## Cómo ejecutar

Los dos proyectos usan los puertos 8000 y 5173: se ejecuta uno a la vez.

**Parte 1 — Utilería**

```powershell
cd semana-13/src
python manage.py runserver
```

```powershell
cd semana-13/frontend
npm install
npm run dev
```

**Parte 2 — Chamba PE**

```powershell
cd semana-13/integrador
pip install -r requirements.txt
python manage.py runserver
```

```powershell
cd semana-13/integrador/frontend
npm install
npm run dev
```

## Limpieza respecto a la Semana 12

- Se borraron las capturas de la Semana 12 y `frontend/dist`.
- Se quitó la app `reservas` (dominio de semanas anteriores) de la carpeta, `INSTALLED_APPS`, `config/urls.py` y el menú de `core/base.html`.
- Se borraron las prácticas S11 (`frontend/src/practica`) y la parte guiada.
- `frontend/src/views` pasó a `frontend/src/pages` (`ProductosView` → `ProductosPage`, etc.). El CRUD con Axios de la Semana 12 quedó como `pages/CategoriasApiPage.jsx`.

---

# PARTE 1 — Utilería (continuación de la Semana 12)

## Ejercicio 1 — Tipo de comercio y canales

| Tipo | Quién vende a quién | Ejemplo peruano |
|---|---|---|
| B2C (Business to Consumer) | Una empresa vende directamente al consumidor final | **Tai Loy** (tailoy.com.pe): la cadena de librerías vende en línea útiles escolares y de oficina a padres de familia y estudiantes |
| B2B (Business to Business) | Una empresa vende a otra empresa, por volumen y con factura | **Artesco**: el fabricante peruano de útiles vende al por mayor a librerías, distribuidoras y colegios |
| C2C (Consumer to Consumer) | Una persona vende a otra persona; la plataforma solo pone el espacio | **Mercado Libre Perú**: una persona vende a otra su calculadora científica o sus libros escolares usados |

**¿De qué tipo es Utilería?** Principalmente **B2C**: la tienda vende cuadernos, lapiceros, mochilas y útiles de oficina directamente a padres de familia, estudiantes y trabajadores. También tiene una parte **B2B**, porque atiende pedidos grandes de colegios y oficinas que piden factura (en el modelo ya existen `Proveedor`, `ComprobantePago` con tipo boleta/factura y pedidos con varios productos).

**Canales que pueden usar la misma API de Django** (`/api/productos/`, `/api/categorias/`, `/api/pedidos/`):

| Canal | Cómo usa la API |
|---|---|
| Web | El panel y la tienda en React consumen la API con Axios (`api.js`) |
| Móvil | Una app Android/iOS pide los mismos productos y registra los mismos pedidos con peticiones HTTP y JSON |
| Redes sociales | Un catálogo de WhatsApp Business, Instagram o Facebook muestra los productos de la API y enlaza a la web para comprar, por ejemplo en la campaña escolar |

Como la API devuelve JSON, no le importa quién la llama: los tres canales comparten los mismos productos, precios, stock y reglas de negocio.

**En React:** la página `frontend/src/pages/TipoComercioPage.jsx` (menú **Semana 13 → Ej. 1 · Tipo de comercio**, ruta `#/s13-tipo-comercio`) muestra las tablas con `map()` y consulta `GET /api/productos/` con la instancia de `api.js` para demostrar que el canal web ya usa la API que compartirían los demás canales. Captura: [`capturas/ej01-react-tipo-comercio.png`](capturas/ej01-react-tipo-comercio.png).

**¿Por qué m-commerce y social commerce son canales y no tipos de comercio?** El **tipo** de comercio responde a *quién le vende a quién* (empresa a persona, empresa a empresa o persona a persona). El **canal** responde a *por dónde* se hace la compra. El m-commerce es comprar desde el celular y el social commerce es comprar desde una red social; en los dos casos Utilería sigue vendiéndole un cuaderno a un padre de familia, así que sigue siendo B2C. Lo único que cambia es el medio por el que llega el cliente: el negocio, los productos y las reglas son los mismos.

## Ejercicio 2 — Módulos y roles

```mermaid
flowchart LR
    subgraph Cliente
        CAT[Catálogo] --> CAR[Carrito] --> PED[Pedidos] --> PAG[Pagos]
    end
    USR[Usuarios y roles] --> CAR
    PED --> INV[Inventario]
    PAG --> NOT[Notificaciones]
    ADM[Panel administrativo] --> CAT & PED & INV
    SEG[Seguridad] -.protege.-> USR & PAG & ADM
```

| Módulo | Qué hace en Utilería | Estado actual | Semana |
|---|---|---|---|
| Catálogo | Productos, categorías, ficha técnica | Modelos, API y pantallas (S3–S12) | S14 |
| Inventario | Stock y ubicación en almacén; descuento con `F()` | Modelos | S14 |
| Carrito | Productos elegidos antes de comprar (estado en React) | Pendiente | S15 |
| Pedidos | Pedido, DetallePedido, estados | Modelos, API y registro con transacción | S15 |
| Usuarios y roles | Inicio de sesión, cliente / vendedor / administrador | Pendiente | S15 |
| Pagos | Pasarela y ComprobantePago (boleta/factura) | Modelo de comprobante | S16 |
| Panel administrativo | Pantallas propias en React | Productos, categorías, pedidos | S16 |
| Seguridad | Token, permisos por rol, HTTPS | Pendiente | S16 |
| Notificaciones | Correo de confirmación del pedido | Pendiente | S16 |

| Rol | Qué puede hacer | Pantalla que usa |
|---|---|---|
| Visitante | Ver el catálogo y buscar productos | `/catalogo-general`, `/productos/:id` |
| Cliente | Lo anterior + carrito, confirmar pedido, pagar, ver sus pedidos | `/carrito`, `/mis-pedidos` |
| Administrador | Gestionar productos, categorías, stock, pedidos y reportes | `/productos`, `/categorias`, `/pedidos`, `/reportes` |

**En React:** la página `frontend/src/pages/ModulosRolesPage.jsx` (menú **Semana 13 → Ej. 2 · Módulos y roles**, ruta `#/s13-modulos-roles`) dibuja el mapa de módulos en tres carriles (compra del cliente, soporte del negocio, gestión y protección) con la semana de cada uno. Los módulos que ya tienen API (catálogo, inventario y pedidos) consultan `GET /api/productos/` y `GET /api/pedidos/` con `Promise.allSettled` y muestran cuántos registros devuelve Django. La tabla de roles enlaza a las pantallas que ya existen. Captura: [`capturas/ej02-react-modulos-roles.png`](capturas/ej02-react-modulos-roles.png).

## Ejercicio 3 — Requisitos

**Funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-01 | Listar los productos con código, nombre, precio, stock y categoría | Alta | `GET /api/productos/` responde 200 con una lista de productos |
| RF-02 | Buscar productos por nombre o código | Alta | `GET /api/productos/?search=col` devuelve solo productos cuyo nombre o código contiene "col" |
| RF-03 | Ordenar el catálogo por precio | Media | `GET /api/productos/?ordering=precio` devuelve los precios de menor a mayor |
| RF-04 | Agregar y quitar productos del carrito | Alta | Al cambiar la cantidad de un producto, el total del carrito se recalcula al instante (S15) |
| RF-05 | Registrar un pedido con varios productos | Alta | `POST /api/pedidos/` responde 201 y crea el Pedido con sus DetallePedido en estado Pendiente (S15) |

**No funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RNF-01 | Rendimiento del catálogo | Alta | `GET /api/productos/` responde en menos de 500 ms |
| RNF-02 | Exactitud del dinero | Alta | Todos los precios se guardan con `DecimalField` y llegan con exactamente 2 decimales (por ejemplo `"1.50"`) |
| RNF-03 | Seguridad de la administración | Alta | `POST`, `PUT` o `DELETE` en `/api/productos/` sin token de administrador responde 401 o 403 (S15) |
| RNF-04 | Adaptable a celulares | Media | A 375 px de ancho el panel se usa sin desplazamiento horizontal |
| RNF-05 | Calidad del código | Media | `python manage.py check`, `npm run lint` y `npm run build` terminan sin errores |

- **Diferencia:** un requisito **funcional** dice *qué hace* el sistema: una acción que el usuario puede ver (listar, buscar, ordenar, registrar un pedido). Si falta, al sistema le falta una función. Uno **no funcional** dice *qué tan bien* lo hace: rapidez, seguridad, exactitud, adaptación al celular o calidad. El sistema puede listar productos (funcional), pero si tarda 10 segundos no cumple el no funcional de rendimiento.
- **"El sistema debe ser rápido y seguro"** es vago porque no dice *qué tan* rápido ni *seguro frente a qué*, así que nadie puede comprobarlo. Reescrito:
  1. **Rápido → RNF-01:** *El listado de productos (`GET /api/productos/`) responde en menos de 500 ms.* Se comprueba midiendo el tiempo de la petición.
  2. **Seguro → RNF-03:** *Crear, modificar o eliminar productos sin token de administrador responde 401 o 403.* Se comprueba enviando la petición sin token y revisando el código de estado.

**En React:** la página `frontend/src/pages/RequisitosPage.jsx` (menú **Semana 13 → Ej. 3 · Requisitos**, ruta `#/s13-requisitos`) muestra las dos tablas y tiene el botón **Verificar requisitos**, que ejecuta contra la API los criterios que se pueden medir hoy (RF-01, RF-02, RF-03, RNF-01 y RNF-02) y marca cada uno como "Cumple" o "No cumple" con el detalle. Resultado: 5 de 5 cumplen. Los demás se marcan como "Se implementa en S15" o "Verificación manual". Captura: [`capturas/ej03-react-requisitos.png`](capturas/ej03-react-requisitos.png).

## Ejercicio 4 — Arquitectura y flujo de compra

```mermaid
flowchart LR
    U[Navegador / móvil] --> R[React + Axios]
    R -- "HTTP + JSON" --> API[API REST · DRF]
    API -- "Serializer valida / convierte" --> DJ[Django · ViewSets]
    DJ -- "ORM" --> DB[(SQLite)]
    R -- "datos de tarjeta (directo)" --> PP[Pasarela de pago]
    PP -- "token" --> R
    R -- "token" --> API
    PP -- "confirmación (webhook)" --> API
```

| Paso | Qué hace React | Qué hace Django | Estado del pedido |
|---|---|---|---|
| 1. Explorar | `GET /api/productos/` y dibuja las tarjetas | Lee productos con el ORM y responde JSON | — |
| 2. Carrito | Guarda producto y cantidad en el estado | Nada (el carrito vive en React) | — |
| 3. Confirmar | `POST /api/pedidos/` con ids y cantidades | Valida stock, lee precios de la BD, calcula total con `Decimal`, crea Pedido y Detalles | `Pendiente` |
| 4. Pagar | Muestra el formulario de la pasarela | Recibe el token y confirma el cobro; crea ComprobantePago | `Pagado` |
| 5. Preparar | El administrador cambia el estado | Descuenta stock con `F()` en una transacción | `Preparando` |
| 6. Entregar | El cliente ve el estado | Actualiza el estado | `Entregado` |

**¿Por qué el sistema no recibe el número de tarjeta?** El formulario de pago es de la pasarela (Culqi, Niubiz, Mercado Pago): la tarjeta va del navegador directo a la pasarela, que devuelve un **token** de un solo uso. Django solo guarda el token y la confirmación. Así la tienda no almacena datos sensibles, no necesita certificación PCI-DSS y, si su base de datos se filtrara, no habría tarjetas que robar.

**En React:** la página `frontend/src/pages/ArquitecturaPage.jsx` (menú **Semana 13 → Ej. 4 · Arquitectura y flujo**, ruta `#/s13-arquitectura`) dibuja la arquitectura como un SVG (React, API REST con DRF, Django, base de datos y pasarela de pago) con lo que viaja en cada flecha. Debajo están los 6 pasos del flujo de compra: al elegir un paso se resaltan en el diagrama las capas y flechas que participan, y la tabla marca qué hace React, qué hace Django y el estado del pedido. El botón **Enviar petición** hace un `GET /api/productos/` real y muestra el recorrido por cada capa (HTTP 200, 6 productos, ~600 bytes de JSON, ~12 ms). Captura: [`capturas/ej04-react-arquitectura.png`](capturas/ej04-react-arquitectura.png).

## Ejercicio 5 — Reglas de negocio

| Regla | Dónde se aplica | Qué error evita |
|---|---|---|
| El **precio** se lee de la base de datos al crear el pedido (`precio_unitario` se copia de `Producto`) | Django | Que alguien edite la petición y compre un cuaderno de S/ 8 a S/ 0.10 |
| La cantidad no puede superar el **stock**; se descuenta con `F()` dentro de `transaction.atomic` | Django; React solo avisa | Stock negativo cuando dos clientes compran la última unidad a la vez |
| El **dinero** usa `DecimalField` y `Decimal`, no `float` | Django | Errores de redondeo en totales e IGV (`0.1 + 0.2 ≠ 0.3`) |
| Los **datos de tarjeta** no pasan por el servidor; solo se guarda el token | React (formulario de la pasarela) y Django | Robo de tarjetas y responsabilidad legal |
| **Carrito ≠ pedido**: el carrito es temporal en React; el pedido existe cuando Django lo guarda | React y Django | Descontar stock o cobrar por productos que solo se estaban mirando |

**¿Por qué el stock no puede controlarse solo en React?** React corre en el navegador del cliente: cualquiera puede cambiar el código o enviar la petición con Postman saltándose la validación, y cada navegador tiene una copia distinta del stock. Solo el servidor tiene el dato real y puede validarlo y descontarlo de forma atómica.

**Dónde ya está en el código de Django:** `src/utileria/views.py` (`registrar_pedido_transaccion`) usa `transaction.atomic()`, `select_for_update()`, `filter(stock__gte=cantidad).update(stock=F('stock') - cantidad)` y `precio_unitario=producto.precio`; `src/utileria/serializers.py` valida `precio > 0`; `src/utileria/models.py` guarda `precio`, `precio_unitario` y `monto_total` con `DecimalField`.

**En React:** la página `frontend/src/pages/ReglasNegocioPage.jsx` (menú **Semana 13 → Ej. 5 · Reglas de negocio**, ruta `#/s13-reglas`) muestra la tabla de reglas y una demostración de cada una con los productos reales de la API:

1. **Precio:** si Django aceptara el precio del navegador (S/ 0.10) cobraría S/ 0.30 por 3 cuadernos; con el precio de la BD cobra S/ 18.00.
2. **Stock:** dos clientes piden las 12 unidades a la vez; validando solo en React el stock queda en −12, con la regla de Django el segundo pedido se rechaza y el stock queda en 0.
3. **Dinero:** `0.1 + 0.2 = 0.30000000000000004` con float; el IGV de 3 de los 6 productos sale con decimales falsos (`5 × 0.18 = 0.8999999999999999`), con Decimal sale exacto.
4. **Tarjeta:** muestra que a la pasarela va el número de tarjeta y a Django solo `{ pedido, token, monto }`.
5. **Carrito ≠ pedido:** se agregan productos al carrito (estado de React) y al volver a consultar `GET /api/productos/:id/` el stock en la base de datos no cambió.

Captura: [`capturas/ej05-react-reglas-negocio.png`](capturas/ej05-react-reglas-negocio.png).

## Ejercicio 6 — Apps de Django

```powershell
cd semana-13/src
python manage.py startapp catalogo
python manage.py startapp pedidos
python manage.py startapp clientes
python manage.py startapp pagos
python manage.py check
```

```python
# src/config/settings.py
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'django_extensions',
    'core',
    'utileria',
    'catalogo',
    'clientes',
    'pedidos',
    'pagos',
]
```

```
src
├── manage.py
├── config/      configuración del proyecto
├── core/        app base (plantilla base.html)
├── utileria/    modelos y API de las Semanas 3–12; en S14 se reparten en las apps nuevas
├── catalogo/    Producto, Categoria, FichaTecnicaProducto
├── clientes/    Cliente, PerfilCliente
├── pedidos/     Pedido, DetallePedido, Proveedor
└── pagos/       ComprobantePago
```

Salida: `System check identified no issues (0 silenced).` → [`capturas/ej06-utileria-manage-check.txt`](capturas/ej06-utileria-manage-check.txt), estructura en [`capturas/ej06-utileria-estructura-django.txt`](capturas/ej06-utileria-estructura-django.txt).

> Las apps se crearon con `python -m django startapp` porque ya estaban registradas en `settings.py` y `manage.py` no arranca si una app registrada no existe. El resultado es el mismo.

**Proyecto vs. aplicación:** el **proyecto** (`config`) es la configuración global: base de datos, apps instaladas, URLs principales y seguridad; hay uno solo. Una **aplicación** (`catalogo`, `pedidos`) es un módulo con un tema del negocio (modelos, vistas, serializers, URLs) que se registra en el proyecto y podría reutilizarse en otro.

**En React:** la página `frontend/src/pages/EstructuraDjangoPage.jsx` (menú **Semana 13 → Ej. 6 · Apps de Django**, ruta `#/s13-apps-django`) documenta el ejercicio con datos reales de Django. Para eso se agregó el endpoint `GET /api/estructura/` (`src/core/api_views.py`, registrado en `config/urls.py`), que solo responde con `DEBUG=True` y devuelve:

- la estructura de carpetas del proyecto (`config/`) y de cada app propia, leída del disco;
- la lista `INSTALLED_APPS` de `settings.py`;
- todas las apps registradas, clasificadas en *incluidas en Django*, *paquetes instalados* y *propias*, con sus modelos;
- la salida real de `python manage.py check` (ejecutado con `call_command('check')`).

La página muestra los comandos, el árbol de carpetas con las apps nuevas resaltadas, el bloque `INSTALLED_APPS` con `catalogo`, `clientes`, `pedidos` y `pagos` resaltados, la salida de `check` (con un botón para volver a ejecutarlo) y una tabla de diferencias entre proyecto y aplicación. Captura: [`capturas/ej06-react-apps-django.png`](capturas/ej06-react-apps-django.png).

## Ejercicio 7 — Estructura de React

```
frontend/src
├── api.js                    instancia de Axios (baseURL http://127.0.0.1:8000/api/)
├── App.jsx                   menú lateral y navegación
├── components/
│   ├── ProductoCard.jsx      (vacío, S14)
│   ├── Tarjeta.jsx, TarjetaProducto.jsx, ListaProductos.jsx, FormularioProducto.jsx, ...
└── pages/
    ├── ProductosPage.jsx
    ├── TipoComercioPage.jsx ... EstructuraReactPage.jsx   (páginas de los ejercicios S13)
    ├── CategoriasPage.jsx, CategoriasApiPage.jsx, PedidosPage.jsx, PresupuestoPage.jsx, CatalogoGeneralPage.jsx
    └── DashboardPage.jsx, ClientesPage.jsx, InventarioPage.jsx, PagosPage.jsx, ReportesPage.jsx   (vacíos)
```

```js
// frontend/src/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  timeout: 5000,
})

export default api
```

> La guía sugiere `http://localhost:8000/api/`; se usa `127.0.0.1` porque `localhost` en Windows puede resolverse primero a IPv6 (`::1`) y `runserver` escucha en IPv4. La barra final hace que `api.get('productos/')` vaya a `/api/productos/`.

- **components:** piezas pequeñas y reutilizables que reciben datos por props y no saben de qué pantalla vienen (tarjeta de producto, formulario, fila de una lista). `ProductoCard.jsx` será la tarjeta de un producto del catálogo (S14).
- **pages:** pantallas completas, una por ruta del menú (`#/productos`); piden los datos a la API y combinan componentes.
- **api.js:** una sola instancia de Axios con `baseURL` y `timeout`; cada pantalla escribe solo la ruta relativa y, si cambia el servidor, se edita un único archivo.

`pages/ProductosPage.jsx` no está vacío porque ya tenía la pantalla de productos de las semanas 11 y 12. Árbol en texto: [`capturas/ej07-utileria-arbol-react.txt`](capturas/ej07-utileria-arbol-react.txt).

**En React:** la página `frontend/src/pages/EstructuraReactPage.jsx` (menú **Semana 13 → Ej. 7 · Estructura de React**, ruta `#/s13-estructura-react`) arma el árbol de `src/` con `import.meta.glob` de Vite, así que siempre muestra los archivos reales: marca los que pide la guía y los que están vacíos. Muestra el contenido de `api.js`, la `baseURL` y el `timeout` activos, y el botón **Probar la instancia (GET /)** llama a `api.get('/')` y muestra la respuesta de Django. Al final explica `components/`, `pages/` (con los componentes que usa cada página) y `api.js` (con las páginas que lo importan). Captura: [`capturas/ej07-react-estructura.png`](capturas/ej07-react-estructura.png).

## Ejercicio 8 — Mapa de rutas y verificación

| Recurso | Ruta de la API (Django) | Ruta de React | Estado |
|---|---|---|---|
| Productos | `/api/productos/` | `/productos` | Lista |
| Detalle de producto | `/api/productos/:id/` | `/productos/:id` | API lista; pantalla en S14 |
| Categorías | `/api/categorias/` | `/categorias-api` | Lista |
| Pedidos | `/api/pedidos/` | `/pedidos` | Lista |
| Detalle de pedido | `/api/pedidos/:id/` | `/pedidos/:id` | API lista; pantalla en S15 |
| Carrito | — (estado en React) | `/carrito` | S15 |
| Clientes | `/api/clientes/` | `/clientes` | S14 |
| Pagos | `/api/pagos/` | `/pagos` | S16 |

- `python manage.py runserver` → [`capturas/ej08-utileria-runserver.txt`](capturas/ej08-utileria-runserver.txt) y [`capturas/ej08-utileria-api-root.png`](capturas/ej08-utileria-api-root.png)
- `npm run lint` y `npm run build` → [`capturas/ej08-utileria-lint-build.txt`](capturas/ej08-utileria-lint-build.txt) (lint sin errores; build de 142 módulos en `dist/`)
- Pantallas → [`capturas/ej08-utileria-react-productos.png`](capturas/ej08-utileria-react-productos.png) y [`capturas/ej08-utileria-react-categorias-api.png`](capturas/ej08-utileria-react-categorias-api.png)

**Ruta de la API vs. ruta de React:** la ruta de la **API** (`/api/productos/`) es una dirección del servidor Django: recibe una petición HTTP, consulta la base de datos y devuelve **JSON**; la usa el código, no la persona. La ruta de **React** (`#/productos`) es una dirección de la interfaz: indica qué **pantalla** mostrar, React la cambia en el navegador sin recargar y, para llenarla, llama con Axios a una o varias rutas de la API.

**En React:** la página `frontend/src/pages/RutasPage.jsx` (menú **Semana 13 → Ej. 8 · Mapa de rutas**, ruta `#/s13-rutas`) muestra la tabla y el botón **Verificar rutas**, que hace una petición real a cada ruta de la API (las de detalle usan el primer id de la lista) y revisa si la ruta de React está registrada en `App.jsx` (lo lee con `import ... from '../App.jsx?raw'`). Las peticiones aparecen como líneas del `runserver`: 5 de 7 responden 200 y `clientes` y `pagos` dan 404 porque esas apps aún no tienen URLs. Al lado se muestra la salida de `npm run lint` y `npm run build`, y abajo el mismo producto visto como JSON de la API y como dato en la pantalla de React. Las dos líneas 404 que aparecen en la consola del navegador son esas dos peticiones y son esperadas. Captura: [`capturas/ej08-react-rutas.png`](capturas/ej08-react-rutas.png).

---

# PARTE 2 — Proyecto integrador: Chamba PE

Chamba PE conecta a clientes con prestadores de servicios (gasfiteros, electricistas, costureros, primeros auxilios) disponibles cerca y en el momento, como un delivery de servicios.

## Ejercicio 9 — Tabla de equivalencias

| Concepto en clase | En Chamba PE |
|---|---|
| Tipo de comercio y canales | **Marketplace C2C** intermediado por la plataforma (un prestador independiente vende su servicio a una persona) y **B2C** cuando el cliente es una familia u oficina. Canales: **web** (React), **móvil** (notificaciones push con Firebase) y redes sociales para captar prestadores |
| Módulos (catálogo, carrito, clientes, pedidos, pagos, administración) | Rubros y prestadores (catálogo), solicitudes (pedidos), usuarios (clientes y prestadores), verificación DNI y certificaciones, pagos, calificaciones y panel administrativo |
| Entidad principal | **Solicitud** de servicio (detalle: **Pago**) |
| Roles | Visitante, cliente, prestador, administrador |
| Reglas de negocio | Solo aparecen prestadores **verificados y disponibles**; la solicitud solo se envía a un prestador **dentro de su radio de cobertura** |
| Apps y rutas | Apps `usuarios`, `prestadores`, `servicios`, `certificaciones`, `verificacion`, `administracion`, `pagos`, `calificaciones`; API `/api/prestadores/buscar/`, `/api/servicios/solicitudes/`; React `/resultados`, `/solicitudes` |

## Ejercicio 10 — Módulos, roles, requisitos y reglas

```mermaid
flowchart LR
    USR[Usuarios y roles ✔] --> BUS[Búsqueda de prestadores ✔<br/>rubros + mapa]
    BUS --> SOL[Solicitudes ✔<br/>enviar, aceptar, rechazar]
    SOL --> NOT[Notificaciones push ✔]
    SOL --> PAG[Pagos · S15]
    SOL --> CAL[Calificaciones · S15]
    PRE[Prestadores ✔<br/>registro, disponibilidad] --> BUS
    VER[Verificación DNI ✔] --> PRE
    CER[Certificaciones ✔] --> PRE
    ADM[Panel administrativo ✔ parcial<br/>revisión de documentos] --> CER & VER & USR
```

| Módulo | App Django | Estado |
|---|---|---|
| Usuarios y roles (registro, login, sesión, disponibilidad) | `usuarios` | Construido |
| Prestadores y rubros (registro, búsqueda por distancia) | `prestadores` | Construido |
| Solicitudes de servicio (crear, aceptar, rechazar, notificar) | `servicios` | Construido |
| Certificaciones (subir documentos) | `certificaciones` | Construido |
| Verificación de identidad (DNI con OCR) | `verificacion` | Construido |
| Panel administrativo (revisión de documentos y DNI) | `administracion` | Parcial |
| Pagos | `pagos` | Creada en S13 (vacía) |
| Calificaciones y reseñas | `calificaciones` | Creada en S13 (vacía) |

| Rol | Qué puede hacer | Pantalla |
|---|---|---|
| Visitante | Ver rubros, buscar prestadores en el mapa, crear cuenta | `/`, `/resultados`, `/crear-cuenta` |
| Cliente | Enviar solicitudes, ver su estado, pagar y calificar | `/resultados`, `/mis-solicitudes` |
| Prestador | Registrarse, verificar DNI, subir certificados, activar disponibilidad, aceptar o rechazar solicitudes | `/registro-prestador`, `/verificar-dni`, `/certificaciones`, `/disponibilidad`, `/solicitudes` |
| Administrador | Revisar documentos y DNI, gestionar usuarios, rubros, solicitudes, pagos | `/administracion/*` |

**Requisitos funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-01 | Buscar prestadores por rubro y ubicación | Alta | `GET /api/prestadores/buscar/?rubro=1&lat=..&lng=..` devuelve solo prestadores verificados, disponibles y dentro de su radio, ordenados por distancia |
| RF-02 | Registrar prestador con rubros y ubicación | Alta | `POST /api/prestadores/registro/` responde 201 y el prestador queda `pendiente` |
| RF-03 | Enviar una solicitud de servicio | Alta | `POST /api/servicios/solicitudes/` responde 201 y la solicitud queda `pendiente` |
| RF-04 | El prestador acepta o rechaza la solicitud | Alta | `POST .../aceptar/` cambia el estado a `aceptada`; repetirlo responde 400 |
| RF-05 | El administrador aprueba o rechaza documentos | Media | `PATCH /api/administracion/revisiones/:id/` cambia el estado y registra el revisor |
| RF-06 | El cliente califica el servicio (1 a 5) | Media | `POST /api/calificaciones/` solo se acepta para solicitudes aceptadas |

**Requisitos no funcionales**

| ID | Descripción | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RNF-01 | Rendimiento de la búsqueda | Alta | `/api/prestadores/buscar/` responde en menos de 500 ms con 1 000 prestadores (comando `medir_busqueda`) |
| RNF-02 | Seguridad por rol | Alta | Un cliente que llama a `/api/administracion/revisiones/` recibe 403 |
| RNF-03 | Privacidad | Alta | Las fotos del DNI no se sirven por `/media/`; solo un administrador las ve |
| RNF-04 | Calidad | Media | `python manage.py check`, `npm run lint` y `npm run build` sin errores |

**Reglas de negocio**

| Regla | Dónde se aplica | Qué error evita |
|---|---|---|
| Solo aparecen en la búsqueda prestadores `verificado` y `disponible=True` | Django (consulta de `buscar/`) | Enviar clientes a personas no verificadas o que no están trabajando |
| La solicitud solo se acepta si el cliente está dentro del `radio_cobertura_km` del prestador | Django; React muestra el radio en el mapa | Prestadores que reciben pedidos lejos de su zona |
| Solo el prestador dueño puede aceptar o rechazar, y solo una vez (`pendiente` → `aceptada`/`rechazada`) | Django (permisos y validación de estado) | Que otro usuario acepte trabajos ajenos o que se cambie una respuesta ya dada |
| El DNI tiene 8 dígitos y se valida antes de verificar al prestador | React (formulario) y Django (validadores) | Cuentas falsas o DNI mal escritos |
| Los montos de pago se guardan con `DecimalField` y el pago no guarda datos de tarjeta | Django (S15) | Errores de redondeo y robo de tarjetas |
| Una calificación por solicitud, entre 1 y 5, solo si fue aceptada | Django (S15) | Reseñas falsas o repetidas |

## Ejercicio 11 — Arquitectura y flujo principal (solicitar un servicio)

```mermaid
flowchart LR
    C[Cliente] --> R["React (pages + components)"]
    R -- "Axios / fetch · JSON · cookie de sesión + CSRF" --> PX["Vite proxy /api → :8000"]
    PX --> URL["Django: URL → vista de la app"]
    URL --> SER["Serializer: valida reglas"]
    SER --> ORM[Django ORM]
    ORM --> DB[(SQLite)]
    URL -- "Response JSON + código" --> R
    URL -- "push FCM" --> FB[Firebase] --> P[Prestador]
```

| Paso | React | Django | Reglas validadas en el servidor |
|---|---|---|---|
| 1 | `Inicio` carga los rubros (`GET /api/prestadores/rubros/`) | Devuelve rubros | — |
| 2 | `ResultadosPrestadores` envía rubro y ubicación del mapa | `buscar/` calcula distancias y filtra | Verificado, disponible, dentro del radio |
| 3 | `SolicitudServicio` envía `POST /api/servicios/solicitudes/` | Crea la Solicitud `pendiente` y envía push al prestador | Prestador válido, rubro del prestador, descripción y teléfono obligatorios |
| 4 | `SolicitudesRecibidas` (prestador) lista sus solicitudes | Devuelve solo las del prestador en sesión | Rol prestador, dueño de la solicitud |
| 5 | Botón Aceptar / Rechazar | Cambia el estado y guarda `respondida` | Solo desde `pendiente` |
| 6 | El cliente ve el estado (`GET /api/servicios/solicitudes/:id/`) | Devuelve el estado actual | — |
| 7 | Pago y calificación (S15) | Crea Pago y Calificación | Monto `Decimal`, una calificación por solicitud |

**Entidades que se modelarán en la Semana 14**

- **Solicitud** — entidad principal (app `servicios`)
- **Pago** — entidad detalle de la solicitud (app `pagos`)
- **Calificacion** (app `calificaciones`)
- **Prestador** y **Rubro** (app `prestadores`)
- **Perfil** de usuario (app `usuarios`)

## Ejercicio 12 — Apps de Django del integrador

```powershell
cd semana-13/integrador
python manage.py startapp pagos
python manage.py startapp calificaciones
python manage.py check
```

```python
# integrador/core/settings.py
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'certificaciones',
    'corsheaders',
    'rest_framework',
    'prestadores',
    'servicios',
    'administracion',
    'usuarios',
    'verificacion',
    'pagos',
    'calificaciones',
]
```

```
integrador
├── manage.py
├── core/              configuración del proyecto (settings, urls) — se conserva como base
├── usuarios/          Perfil y rol; registro, login, disponibilidad
├── prestadores/       Prestador, Rubro; registro y búsqueda
├── servicios/         Solicitud, TokenFCM; solicitudes y notificaciones
├── certificaciones/   CertificacionPrestador
├── verificacion/      IntentoDni; verificación de identidad
├── administracion/    RevisionDocumento; panel de revisión
├── pagos/             (nueva, S13)
└── calificaciones/    (nueva, S13)
```

Salida: `System check identified no issues (0 silenced).` → [`capturas/ej12-integrador-manage-check.txt`](capturas/ej12-integrador-manage-check.txt), estructura en [`capturas/ej12-integrador-estructura-django.txt`](capturas/ej12-integrador-estructura-django.txt).

> En Chamba PE el proyecto se llama `core` (no hay una app `core` aparte); se conserva como base.

## Ejercicio 13 — Estructura de React y mapa de rutas

Las pantallas estaban sueltas en `src/`. Se movieron a `pages/`, el componente reutilizable `SolicitudServicio` pasó a `components/` y se corrigieron los imports. Se agregó Axios (`npm install axios`) y una instancia en `api.js`, conservando las funciones `enviarJson`, `leerCookie` y `erroresPorCampo` que ya usan las pantallas.

```
integrador/frontend/src
├── api.js                        instancia de Axios + funciones existentes
├── App.jsx                       rutas con react-router-dom
├── components/
│   └── SolicitudServicio.jsx
└── pages/
    ├── Inicio.jsx, ResultadosPrestadores.jsx, RegistroPrestador.jsx, RegistroCliente.jsx, IniciarSesion.jsx
    ├── Disponibilidad.jsx, VerificarDni.jsx, UploadCertificado.jsx, SolicitudesRecibidas.jsx, RevisionDocumentos.jsx
    └── DashboardPage.jsx, UsuariosPage.jsx, PrestadoresPage.jsx, RubrosPage.jsx,
        SolicitudesPage.jsx, PagosPage.jsx, CalificacionesPage.jsx          (vacíos: pantallas del panel)
```

```js
// integrador/frontend/src/api.js (agregado)
import axios from 'axios'

const api = axios.create({
  baseURL: '/api/',
  timeout: 5000,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
})

export default api
```

La `baseURL` es `/api/` (no `http://localhost:8000/api/`) porque Chamba PE usa la **cookie de sesión** de Django: Vite reenvía `/api` a `http://127.0.0.1:8000` (proxy en `vite.config.js`), así React y Django comparten el mismo origen y la cookie y el token CSRF viajan solos.

| Recurso | Ruta de la API (Django) | Ruta de React | Estado |
|---|---|---|---|
| Sesión | `/api/usuarios/login/`, `logout/`, `yo/`, `csrf/` | `/ingresar` | Listo |
| Registro de cliente | `/api/usuarios/registro/` | `/crear-cuenta` | Listo |
| Disponibilidad | `/api/usuarios/disponibilidad/` | `/disponibilidad` | Listo |
| Rubros | `/api/prestadores/rubros/` | `/` y `/administracion/rubros` | Listo / S14 |
| Búsqueda de prestadores | `/api/prestadores/buscar/` | `/resultados` | Listo |
| Registro de prestador | `/api/prestadores/registro/` | `/registro-prestador` | Listo |
| Solicitudes (cliente) | `/api/servicios/solicitudes/`, `/api/servicios/solicitudes/:id/` | `/resultados` (modal) | Listo |
| Solicitudes (prestador) | `/api/servicios/solicitudes/recibidas/`, `.../:id/aceptar/`, `.../:id/rechazar/` | `/solicitudes`, `/solicitudes/:id` | Listo |
| Certificaciones | `/api/certificaciones/upload/` | `/certificaciones` | Listo |
| Verificación DNI | `/api/verificacion/dni/` | `/verificar-dni` | Listo |
| Revisión de documentos | `/api/administracion/revisiones/` | `/administracion/revisiones` | Listo |
| Panel / resumen | `/api/administracion/resumen/` | `/administracion` | S16 |
| Usuarios | `/api/usuarios/` | `/administracion/usuarios` | S15 |
| Prestadores (admin) | `/api/prestadores/` | `/administracion/prestadores` | S14 |
| Solicitudes (admin) | `/api/servicios/solicitudes/?todas=1` | `/administracion/solicitudes` | S14 |
| Pagos | `/api/pagos/` | `/administracion/pagos` | S15 |
| Calificaciones | `/api/calificaciones/` | `/administracion/calificaciones` | S15 |

Árbol completo en [`capturas/ej13-integrador-arbol-react.txt`](capturas/ej13-integrador-arbol-react.txt).

## Ejercicio 14 — Verificación y publicación

- `python manage.py check`, `npm run lint` (ESLint) y `npm run build` sin errores → [`capturas/ej14-integrador-check-lint-build.txt`](capturas/ej14-integrador-check-lint-build.txt). El build solo muestra un aviso de tamaño del bundle (Firebase y Leaflet), no un error.
- API funcionando → [`capturas/ej14-integrador-runserver.txt`](capturas/ej14-integrador-runserver.txt) y [`capturas/ej14-integrador-api-rubros.png`](capturas/ej14-integrador-api-rubros.png) (`/api/administracion/revisiones/` responde 403 sin sesión de administrador, como se espera).
- Pantallas → [`capturas/ej14-integrador-react-inicio.png`](capturas/ej14-integrador-react-inicio.png) y [`capturas/ej14-integrador-react-resultados.png`](capturas/ej14-integrador-react-resultados.png)
- `node_modules`, `dist`, `db.sqlite3` y `media` ignorados por git → [`capturas/ej14-git-ignorados.txt`](capturas/ej14-git-ignorados.txt)

## Componentes de React (Utilería)

| Archivo | Uso |
|---|---|
| `components/AppLayout.jsx` | Menú lateral agrupado (Gestión, API) y encabezado |
| `components/Tarjeta.jsx` | Contenedor con título |
| `components/ProductoCard.jsx` | Vacío; tarjeta de producto conectada a la API (S14) |
| `components/ListaProductos.jsx` / `TarjetaProducto.jsx` | Lista y tarjeta de producto |
| `components/FormularioProducto.jsx` / `FormularioCategoria.jsx` | Formularios controlados con validación |
| `components/ListaCategorias.jsx` / `TarjetaCategoria.jsx` / `DetalleCategoria.jsx` / `ItemProductoCategoria.jsx` | Categorías y sus productos |
| `components/DetallePedido.jsx` / `ItemDetalle.jsx` | Pedido con sus líneas y total |
| `pages/CategoriasApiPage.jsx` | CRUD de categorías contra `/api/categorias/` con Axios (GET, POST, PATCH, DELETE y búsqueda) |
