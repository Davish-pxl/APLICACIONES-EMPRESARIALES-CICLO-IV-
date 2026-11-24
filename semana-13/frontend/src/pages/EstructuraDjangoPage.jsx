import { useEffect, useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

const appsNuevas = ['catalogo', 'pedidos', 'clientes', 'pagos']

const comandos = [
  'cd semana-13\\src',
  'python manage.py startapp catalogo',
  'python manage.py startapp pedidos',
  'python manage.py startapp clientes',
  'python manage.py startapp pagos',
  'python manage.py check',
]

const origenes = {
  django: 'Incluida en Django',
  terceros: 'Paquete instalado (pip)',
  propia: 'Propia del proyecto',
}

const diferencias = [
  { aspecto: 'Qué es', proyecto: 'El sitio completo y su configuración global', app: 'Un módulo con un solo tema del negocio' },
  { aspecto: 'Cuántos hay', proyecto: 'Uno solo (config)', app: 'Varias (catalogo, pedidos, clientes, pagos...)' },
  { aspecto: 'Se crea con', proyecto: 'django-admin startproject config .', app: 'python manage.py startapp catalogo' },
  { aspecto: 'Contiene', proyecto: 'settings.py, urls.py, wsgi.py, asgi.py', app: 'models.py, views.py, admin.py, apps.py, migrations/' },
  { aspecto: 'Reutilizable', proyecto: 'No: es propio de este sitio', app: 'Sí: se puede copiar a otro proyecto y registrarla' },
]

function Arbol({ nombre, archivos, destacado, etiqueta }) {
  return (
    <li className={destacado ? 'arbol-destacado' : ''}>
      <span className="arbol-carpeta">📁 {nombre}/</span>
      {etiqueta && <span className="arbol-etiqueta">{etiqueta}</span>}
      <ul>
        {archivos.map((archivo) => (
          <li key={archivo.nombre}>
            {archivo.carpeta ? `📁 ${archivo.nombre}/` : `📄 ${archivo.nombre}`}
          </li>
        ))}
      </ul>
    </li>
  )
}

function EstructuraDjangoPage({ active }) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(false)

  async function cargar() {
    setCargando(true)
    setError(false)
    try {
      const respuesta = await api.get('/estructura/')
      setDatos(respuesta.data)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (!active || datos !== null) return

    api.get('/estructura/')
      .then((respuesta) => setDatos(respuesta.data))
      .catch(() => setError(true))
  }, [active, datos])

  const propias = datos ? datos.aplicaciones.filter((app) => app.origen === 'propia') : []

  return (
    <>
      <h1 className="view-title">Apps de Django</h1>

      <Tarjeta titulo="Comandos ejecutados (en la carpeta de manage.py)">
        <pre className="terminal">
          {comandos.map((comando) => `PS> ${comando}`).join('\n')}
        </pre>
      </Tarjeta>

      {error && (
        <p className="api-message api-message-error" role="alert">
          No se pudo leer /api/estructura/. Ejecute python manage.py runserver en la carpeta src.
        </p>
      )}
      {!datos && !error && <p className="api-message" role="status">Consultando a Django...</p>}

      {datos && (
        <>
          <div className="estructura-columnas">
            <Tarjeta titulo="Estructura de carpetas">
              <ul className="arbol">
                <li>
                  <span className="arbol-carpeta">📁 {datos.proyecto.carpeta}/</span>
                  <ul>
                    <li>📄 manage.py</li>
                    <Arbol nombre={datos.proyecto.paquete} archivos={datos.proyecto.archivos} etiqueta="proyecto" />
                    {propias.map((app) => (
                      <Arbol
                        key={app.nombre}
                        nombre={app.nombre}
                        archivos={app.archivos}
                        destacado={appsNuevas.includes(app.nombre)}
                        etiqueta={appsNuevas.includes(app.nombre) ? 'app nueva S13' : 'app'}
                      />
                    ))}
                  </ul>
                </li>
              </ul>
            </Tarjeta>

            <div>
              <Tarjeta titulo={`${datos.proyecto.settings.replace('.', '/')}.py`}>
                <pre className="codigo">
                  <span>INSTALLED_APPS = [</span>
                  {datos.installed_apps.map((app) => (
                    <span key={app} className={appsNuevas.includes(app) ? 'codigo-nuevo' : ''}>
                      {`    '${app}',`}
                    </span>
                  ))}
                  <span>]</span>
                </pre>
              </Tarjeta>

              <Tarjeta titulo="Salida de python manage.py check">
                <pre className={`terminal ${datos.check.ok ? 'terminal-ok' : 'terminal-error'}`}>
                  {`PS> python manage.py check\n${datos.check.salida}`}
                </pre>
                <button type="button" className="btn-secundario" onClick={cargar} disabled={cargando}>
                  {cargando ? 'Ejecutando...' : 'Volver a ejecutar check'}
                </button>
              </Tarjeta>
            </div>
          </div>

          <h2 className="subtitulo-seccion">Apps registradas ({datos.aplicaciones.length})</h2>
          <div className="table-card">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>App</th>
                    <th>Origen</th>
                    <th>Modelos</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.aplicaciones.map((app) => (
                    <tr key={app.nombre} className={appsNuevas.includes(app.nombre) ? 'arq-fila-actual' : ''}>
                      <td><code>{app.nombre}</code></td>
                      <td>{origenes[app.origen]}</td>
                      <td>{app.modelos.length > 0 ? app.modelos.join(', ') : appsNuevas.includes(app.nombre) ? 'Sin modelos todavía (S14)' : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <h2 className="subtitulo-seccion">Proyecto vs. aplicación</h2>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Aspecto</th>
                <th>Proyecto</th>
                <th>Aplicación</th>
              </tr>
            </thead>
            <tbody>
              {diferencias.map((fila) => (
                <tr key={fila.aspecto}>
                  <td><strong>{fila.aspecto}</strong></td>
                  <td>{fila.proyecto}</td>
                  <td>{fila.app}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Tarjeta titulo="Con mis palabras">
        <p>
          El <strong>proyecto</strong> es la tienda completa: decide qué base de datos se usa, qué apps están
          instaladas, cuáles son las URLs principales y la configuración de seguridad. En Utilería es la carpeta
          config y hay uno solo.
        </p>
        <p>
          Una <strong>aplicación</strong> es una parte de la tienda dedicada a un solo tema del negocio, con sus
          propios modelos, vistas y URLs: catalogo se encarga de productos y categorías, pedidos de los pedidos y
          sus detalles. El proyecto reúne a las apps; una app sola no funciona hasta que se registra en
          INSTALLED_APPS.
        </p>
      </Tarjeta>
    </>
  )
}

export default EstructuraDjangoPage
