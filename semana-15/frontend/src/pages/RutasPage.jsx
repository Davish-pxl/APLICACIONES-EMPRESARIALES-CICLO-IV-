import { useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'
import fuenteApp from '../App.jsx?raw'

const rutas = [
  { recurso: 'Productos', api: '/productos/', react: '/productos', semana: 'S14' },
  { recurso: 'Detalle de producto', api: '/productos/:id/', react: '/productos/:id', semana: 'S14', lista: '/productos/' },
  { recurso: 'Categorías', api: '/categorias/', react: '/categorias-api', semana: 'S14' },
  { recurso: 'Pedidos', api: '/pedidos/', react: '/pedidos', semana: 'S15' },
  { recurso: 'Detalle de pedido', api: '/pedidos/:id/', react: '/pedidos/:id', semana: 'S15', lista: '/pedidos/' },
  { recurso: 'Carrito', api: null, react: '/carrito', semana: 'S15' },
  { recurso: 'Clientes', api: '/clientes/', react: '/clientes', semana: 'S14' },
  { recurso: 'Pagos', api: '/pagos/', react: '/pagos', semana: 'S16' },
]

const rutasReact = [...fuenteApp.matchAll(/path: '([^']+)'/g)].map((coincidencia) => coincidencia[1])

const salidaBuild = `PS semana-13\\frontend> npm run lint
> oxlint
exit code: 0

PS semana-13\\frontend> npm run build
> vite build
vite v8.3.4 building client environment for production...
✓ 142 modules transformed.
dist/index.html                   0.55 kB │ gzip:   0.35 kB
dist/assets/index-Rg8couYg.css   15.99 kB │ gzip:   4.41 kB
dist/assets/index-Dr0qLKpF.js   456.68 kB │ gzip: 135.79 kB
✓ built in 748ms`

async function consultar(ruta) {
  if (!ruta.api) return { ruta, estado: null }

  let url = ruta.api
  if (ruta.lista) {
    const lista = await api.get(ruta.lista)
    url = ruta.api.replace(':id', lista.data[0].id)
  }

  const inicio = performance.now()
  try {
    const respuesta = await api.get(url)
    const datos = respuesta.data
    return {
      ruta,
      url,
      estado: respuesta.status,
      milisegundos: Math.round(performance.now() - inicio),
      detalle: Array.isArray(datos) ? `${datos.length} registros` : `id ${datos.id}`,
      ejemplo: Array.isArray(datos) ? datos[0] : datos,
    }
  } catch (error) {
    return { ruta, url, estado: error.response ? error.response.status : 0 }
  }
}

function RutasPage() {
  const [resultados, setResultados] = useState(null)
  const [verificando, setVerificando] = useState(false)

  async function verificar() {
    setVerificando(true)
    setResultados(await Promise.all(rutas.map(consultar)))
    setVerificando(false)
  }

  const resultado = (ruta) => resultados && resultados.find((item) => item.ruta === ruta)
  const peticiones = resultados ? resultados.filter((item) => item.estado !== null) : []
  const ejemploProducto = resultados && resultados[0].ejemplo

  return (
    <>
      <h1 className="view-title">Mapa de rutas y verificación</h1>

      <Tarjeta titulo="Mapa de rutas de Utilería">
        <p>
          La columna Django se comprueba con una petición real a la API; la columna React se comprueba leyendo las
          rutas registradas en App.jsx.
        </p>
        <button type="button" className="btn-guardar" onClick={verificar} disabled={verificando}>
          {verificando ? 'Verificando...' : 'Verificar rutas'}
        </button>
      </Tarjeta>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Recurso</th>
                <th>Ruta de la API (Django)</th>
                <th>Ruta de React</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rutas.map((ruta) => {
                const consulta = resultado(ruta)
                const enReact = rutasReact.includes(ruta.react)
                const apiLista = consulta && consulta.estado === 200
                return (
                  <tr key={ruta.recurso}>
                    <td><strong>{ruta.recurso}</strong></td>
                    <td>
                      {ruta.api ? <code>/api{ruta.api}</code> : '— (estado de React)'}
                      {consulta && consulta.estado !== null && (
                        <div className={apiLista ? 'regla-bien' : 'regla-mal'}>
                          {apiLista ? `✔ HTTP 200 · ${consulta.detalle}` : `✘ HTTP ${consulta.estado}`}
                        </div>
                      )}
                    </td>
                    <td>
                      <code>{ruta.react}</code>
                      <div className={enReact ? 'regla-bien' : 'regla-nota'}>
                        {enReact ? <a href={`#${ruta.react}`}>✔ Registrada en App.jsx</a> : 'Por crear'}
                      </div>
                    </td>
                    <td>
                      <span className="arq-estado">
                        {(!ruta.api || apiLista) && enReact ? 'Lista' : `Se completa en ${ruta.semana}`}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="estructura-columnas">
        <Tarjeta titulo="python manage.py runserver">
          <pre className={`terminal ${resultados ? 'terminal-ok' : ''}`}>
            {[
              'PS semana-13\\src> python manage.py runserver',
              'System check identified no issues (0 silenced).',
              'Django version 6.1.2, using settings \'config.settings\'',
              `Starting development server at ${api.defaults.baseURL.replace('api/', '')}`,
              '',
              ...(resultados
                ? peticiones.map((item) => `"GET /api${item.url} HTTP/1.1" ${item.estado}${item.milisegundos ? ` · ${item.milisegundos} ms` : ''}`)
                : ['Pulse "Verificar rutas" para ver las peticiones de esta página.']),
            ].join('\n')}
          </pre>
          {resultados && (
            <p className="regla-nota">
              {peticiones.filter((item) => item.estado === 200).length} de {peticiones.length} rutas de la API
              respondieron; las que dan 404 son de apps que aún no tienen modelos ni URLs.
            </p>
          )}
        </Tarjeta>

        <Tarjeta titulo="npm run lint y npm run build">
          <pre className="terminal terminal-ok">{salidaBuild}</pre>
          <p className="regla-nota">
            El build genera la carpeta dist/ con un solo HTML, un CSS y un JS listos para publicar.
          </p>
        </Tarjeta>
      </div>

      <h2 className="subtitulo-seccion">Ruta de la API vs. ruta de React</h2>
      <div className="reglas-demos">
        <Tarjeta titulo="/api/productos/ → Django">
          <p>
            La atiende <strong>Django</strong>. No dibuja nada: responde <strong>JSON</strong> para que lo lea un
            programa.
          </p>
          {ejemploProducto && <pre className="regla-json">{JSON.stringify(ejemploProducto, null, 2)}</pre>}
        </Tarjeta>

        <Tarjeta titulo="#/productos → React">
          <p>
            La resuelve <strong>React</strong> en el navegador, sin pedirle una página nueva al servidor. Es lo que
            el <strong>usuario ve</strong>: una pantalla que, por dentro, llama a una o varias rutas de la API.
          </p>
          {ejemploProducto && (
            <p className="regla-bien">
              El mismo dato en pantalla: {ejemploProducto.nombre} · S/ {ejemploProducto.precio} · stock{' '}
              {ejemploProducto.stock}. <a href="#/productos">Abrir la pantalla</a>
            </p>
          )}
        </Tarjeta>
      </div>

      <Tarjeta titulo="Con mis palabras">
        <p>
          Una <strong>ruta de la API</strong> es una dirección del servidor Django: recibe una petición HTTP
          (GET, POST, PATCH), consulta la base de datos y devuelve datos en JSON. Empieza con /api/ y la usa el
          código, no la persona.
        </p>
        <p>
          Una <strong>ruta de React</strong> es una dirección de la interfaz: indica qué pantalla mostrar. React la
          cambia en el navegador sin recargar la página y, para llenar esa pantalla, llama con Axios a las rutas de
          la API. Por eso una ruta de React puede usar varias rutas de la API, y una ruta de la API puede servir a
          varias pantallas.
        </p>
      </Tarjeta>
    </>
  )
}

export default RutasPage
