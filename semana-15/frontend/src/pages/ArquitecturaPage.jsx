import { useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

const nodos = [
  { id: 'react', x: 10, y: 40, titulo: 'React', detalle: 'Axios (api.js)' },
  { id: 'drf', x: 290, y: 40, titulo: 'API REST · DRF', detalle: 'ViewSet · Serializer' },
  { id: 'django', x: 570, y: 40, titulo: 'Django', detalle: 'Modelos y reglas' },
  { id: 'db', x: 850, y: 40, titulo: 'Base de datos', detalle: 'SQLite' },
  { id: 'pasarela', x: 290, y: 250, titulo: 'Pasarela de pago', detalle: 'Culqi · Niubiz' },
]

const conexiones = [
  { id: 'react-drf', d: 'M160 68 H290', texto: ['HTTP + JSON', 'GET · POST · PATCH'], tx: 225, ty: 42 },
  { id: 'drf-react', d: 'M290 112 H160', texto: ['JSON + código', '200 · 201 · 400'], tx: 225, ty: 134 },
  { id: 'drf-django', d: 'M440 68 H570', texto: ['datos validados', 'serializer.save()'], tx: 505, ty: 42 },
  { id: 'django-drf', d: 'M570 112 H440', texto: ['objetos del', 'modelo'], tx: 505, ty: 134 },
  { id: 'django-db', d: 'M720 68 H850', texto: ['ORM → SQL', 'INSERT · SELECT'], tx: 785, ty: 42 },
  { id: 'db-django', d: 'M850 112 H720', texto: ['filas de', 'las tablas'], tx: 785, ty: 134 },
  { id: 'react-pasarela', d: 'M60 130 V290 H290', texto: ['datos de tarjeta', '(directo, sin Django)'], tx: 210, ty: 262 },
  { id: 'pasarela-react', d: 'M290 320 H110 V130', texto: ['token de un', 'solo uso'], tx: 210, ty: 340 },
  { id: 'pasarela-django', d: 'M440 290 H645 V130', texto: ['confirmación', '(webhook)'], tx: 545, ty: 262 },
]

const pasos = [
  {
    nombre: 'Explorar',
    react: 'Pide GET /api/productos/ y dibuja las tarjetas del catálogo.',
    django: 'El ViewSet lee los productos con el ORM y el serializer los convierte a JSON.',
    estado: '—',
    activos: ['react', 'drf', 'django', 'db', 'react-drf', 'drf-react', 'drf-django', 'django-drf', 'django-db', 'db-django'],
  },
  {
    nombre: 'Carrito',
    react: 'Guarda producto y cantidad en el estado (useState) y recalcula el total.',
    django: 'No interviene: el carrito todavía no es un pedido.',
    estado: '—',
    activos: ['react'],
  },
  {
    nombre: 'Confirmar pedido',
    react: 'Envía POST /api/pedidos/ con los ids de producto y las cantidades.',
    django: 'Valida el stock, lee el precio de la BD, calcula el total con Decimal y crea Pedido y DetallePedido.',
    estado: 'Pendiente',
    activos: ['react', 'drf', 'django', 'db', 'react-drf', 'drf-react', 'drf-django', 'django-db'],
  },
  {
    nombre: 'Pagar',
    react: 'Muestra el formulario de la pasarela; la tarjeta viaja directo a ella y React recibe un token.',
    django: 'Recibe el token, confirma el cobro con la pasarela (webhook) y crea el ComprobantePago.',
    estado: 'Pendiente → Pagado',
    activos: ['react', 'pasarela', 'django', 'drf', 'db', 'react-pasarela', 'pasarela-react', 'react-drf', 'pasarela-django', 'django-db'],
  },
  {
    nombre: 'Preparar',
    react: 'El administrador cambia el estado desde su panel (PATCH /api/pedidos/:id/).',
    django: 'Descuenta el stock con F() dentro de transaction.atomic y guarda el nuevo estado.',
    estado: 'Pagado → Preparando',
    activos: ['react', 'drf', 'django', 'db', 'react-drf', 'drf-react', 'drf-django', 'django-db'],
  },
  {
    nombre: 'Entregar',
    react: 'El cliente ve el estado actualizado en "Mis pedidos".',
    django: 'Guarda el estado final y la fecha de entrega.',
    estado: 'Preparando → Entregado',
    activos: ['react', 'drf', 'django', 'db', 'react-drf', 'drf-react', 'drf-django', 'django-db'],
  },
]

function ArquitecturaPage() {
  const [pasoActual, setPasoActual] = useState(0)
  const [traza, setTraza] = useState(null)
  const [probando, setProbando] = useState(false)

  const paso = pasos[pasoActual]
  const activo = (id) => paso.activos.includes(id)

  async function probarPeticion() {
    setProbando(true)
    const inicio = performance.now()
    try {
      const respuesta = await api.get('/productos/')
      setTraza({
        ok: true,
        url: api.getUri({ url: '/productos/' }),
        estado: respuesta.status,
        cantidad: respuesta.data.length,
        bytes: JSON.stringify(respuesta.data).length,
        milisegundos: Math.round(performance.now() - inicio),
        nombres: respuesta.data.slice(0, 3).map((producto) => `${producto.nombre} (S/ ${producto.precio})`),
      })
    } catch {
      setTraza({ ok: false })
    } finally {
      setProbando(false)
    }
  }

  return (
    <>
      <h1 className="view-title">Arquitectura y flujo de compra</h1>

      <Tarjeta titulo="Arquitectura de Utilería">
        <p>
          Las capas resaltadas son las que participan en el paso <strong>{paso.nombre}</strong>. Cambie de paso en el
          flujo de compra para ver qué viaja entre cada capa.
        </p>
        <div className="arq-diagrama">
          <svg viewBox="0 0 1010 370" role="img" aria-label="Diagrama de arquitectura de Utilería">
            <defs>
              <marker id="arq-flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
              </marker>
            </defs>
            {conexiones.map((conexion) => (
              <g key={conexion.id} className={`arq-conexion ${activo(conexion.id) ? 'arq-activo' : ''}`}>
                <path d={conexion.d} fill="none" markerEnd="url(#arq-flecha)" />
                <text x={conexion.tx} y={conexion.ty} textAnchor="middle">
                  {conexion.texto.map((linea, indice) => (
                    <tspan key={linea} x={conexion.tx} dy={indice === 0 ? 0 : 13}>{linea}</tspan>
                  ))}
                </text>
              </g>
            ))}
            {nodos.map((nodo) => (
              <g key={nodo.id} className={`arq-nodo ${activo(nodo.id) ? 'arq-activo' : ''}`}>
                <rect x={nodo.x} y={nodo.y} width="150" height="90" rx="12" />
                <text x={nodo.x + 75} y={nodo.y + 40} textAnchor="middle" className="arq-nodo-titulo">{nodo.titulo}</text>
                <text x={nodo.x + 75} y={nodo.y + 62} textAnchor="middle" className="arq-nodo-detalle">{nodo.detalle}</text>
              </g>
            ))}
          </svg>
        </div>
      </Tarjeta>

      <h2 className="subtitulo-seccion">Flujo de compra</h2>
      <div className="arq-pasos" role="tablist" aria-label="Pasos del flujo de compra">
        {pasos.map((item, indice) => (
          <button
            key={item.nombre}
            type="button"
            role="tab"
            aria-selected={indice === pasoActual}
            className={`arq-paso ${indice === pasoActual ? 'arq-paso-actual' : ''}`}
            onClick={() => setPasoActual(indice)}
          >
            <span className="arq-paso-numero">{indice + 1}</span>
            {item.nombre}
          </button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Paso</th>
                <th>Qué hace React</th>
                <th>Qué hace Django</th>
                <th>Estado del pedido</th>
              </tr>
            </thead>
            <tbody>
              {pasos.map((item, indice) => (
                <tr
                  key={item.nombre}
                  className={indice === pasoActual ? 'arq-fila-actual' : ''}
                  onClick={() => setPasoActual(indice)}
                >
                  <td><strong>{indice + 1}. {item.nombre}</strong></td>
                  <td>{item.react}</td>
                  <td>{item.django}</td>
                  <td><span className="arq-estado">{item.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Tarjeta titulo="Probar la arquitectura con una petición real">
        <p>Envía GET /api/productos/ y muestra lo que pasa en cada capa.</p>
        <button type="button" className="btn-guardar" onClick={probarPeticion} disabled={probando}>
          {probando ? 'Consultando...' : 'Enviar petición'}
        </button>
        {traza && !traza.ok && (
          <p className="api-message api-message-error" role="alert">
            La API no respondió. Ejecute python manage.py runserver en la carpeta src.
          </p>
        )}
        {traza && traza.ok && (
          <ol className="arq-traza">
            <li><strong>React</strong> envía GET {traza.url} con Axios.</li>
            <li><strong>DRF</strong>: el Router dirige a ProductoViewSet y ProductoSerializer convierte cada producto a JSON.</li>
            <li><strong>Django ORM</strong> traduce la consulta a SQL y la ejecuta en SQLite.</li>
            <li><strong>Respuesta</strong>: HTTP {traza.estado}, {traza.cantidad} productos, {traza.bytes} bytes de JSON, en {traza.milisegundos} ms.</li>
            <li><strong>React</strong> vuelve a dibujar la pantalla con los datos: {traza.nombres.join(', ')}…</li>
          </ol>
        )}
      </Tarjeta>

      <Tarjeta titulo="¿Por qué el sistema no recibe el número de tarjeta?">
        <p>
          El formulario de pago pertenece a la <strong>pasarela</strong>: el número de tarjeta viaja del navegador
          directamente a ella, y la pasarela devuelve un <strong>token</strong> de un solo uso. React envía ese token
          a Django, y Django solo guarda el token y la confirmación del pago.
        </p>
        <p>
          Así Utilería nunca almacena datos de tarjeta: no necesita certificarse en PCI-DSS, no carga con esa
          responsabilidad legal y, si alguien robara su base de datos, no encontraría ninguna tarjeta.
        </p>
      </Tarjeta>
    </>
  )
}

export default ArquitecturaPage
