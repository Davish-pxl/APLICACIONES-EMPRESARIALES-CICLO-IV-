import { useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'
import estaPagina from './EstructuraReactPage.jsx?raw'

const fuentes = {
  ...import.meta.glob('/src/**/*.{js,jsx,css}', { query: '?raw', import: 'default', eager: true }),
  '/src/pages/EstructuraReactPage.jsx': estaPagina,
}
const recursos = import.meta.glob('/src/assets/*', { query: '?url', import: 'default', eager: true })

const archivos = [
  ...Object.entries(fuentes).map(([ruta, contenido]) => ({ ruta: ruta.replace('/src/', ''), contenido })),
  ...Object.keys(recursos).map((ruta) => ({ ruta: ruta.replace('/src/', ''), contenido: null })),
].sort((a, b) => a.ruta.localeCompare(b.ruta))

const pedidos = ['components/ProductoCard.jsx', 'pages/ProductosPage.jsx', 'api.js']

function construirArbol(lista) {
  const raiz = { carpetas: {}, archivos: [] }
  lista.forEach((archivo) => {
    const partes = archivo.ruta.split('/')
    let nodo = raiz
    partes.slice(0, -1).forEach((carpeta) => {
      nodo.carpetas[carpeta] = nodo.carpetas[carpeta] || { carpetas: {}, archivos: [] }
      nodo = nodo.carpetas[carpeta]
    })
    nodo.archivos.push({ ...archivo, nombre: partes[partes.length - 1] })
  })
  return raiz
}

function lineas(contenido) {
  if (contenido === null) return null
  return contenido.trim() === '' ? 0 : contenido.trim().split('\n').length
}

function componentesUsados(contenido) {
  return [...contenido.matchAll(/from '\.\.\/components\/(\w+)'/g)].map((coincidencia) => coincidencia[1])
}

function NodoArbol({ nombre, nodo, ruta }) {
  return (
    <li>
      <span className={`arbol-carpeta ${['components', 'pages'].includes(nombre) ? 'arbol-resaltado' : ''}`}>📁 {nombre}/</span>
      {['components', 'pages'].includes(nombre) && (
        <span className="arbol-etiqueta">{nodo.archivos.length} archivos</span>
      )}
      <ul>
        {Object.entries(nodo.carpetas).map(([carpeta, hijo]) => (
          <NodoArbol key={carpeta} nombre={carpeta} nodo={hijo} ruta={`${ruta}${carpeta}/`} />
        ))}
        {nodo.archivos.map((archivo) => {
          const total = lineas(archivo.contenido)
          const esPedido = pedidos.includes(archivo.ruta)
          return (
            <li key={archivo.ruta} className={esPedido ? 'arbol-pedido' : ''}>
              📄 {archivo.nombre}
              {total === 0 && <span className="arbol-etiqueta arbol-vacio">vacío</span>}
              {esPedido && <span className="arbol-etiqueta arbol-guia">pide la guía</span>}
            </li>
          )
        })}
      </ul>
    </li>
  )
}

function EstructuraReactPage() {
  const [prueba, setPrueba] = useState(null)
  const [probando, setProbando] = useState(false)

  const arbol = construirArbol(archivos)
  const contenidoApi = fuentes['/src/api.js']
  const paginas = archivos.filter((archivo) => archivo.ruta.startsWith('pages/'))
  const paginasConApi = paginas.filter((pagina) => pagina.contenido.includes("from '../api'"))
  const paginasConComponentes = paginas
    .map((pagina) => ({ nombre: pagina.ruta.replace('pages/', ''), usa: componentesUsados(pagina.contenido) }))
    .filter((pagina) => pagina.usa.length > 0)

  async function probarInstancia() {
    setProbando(true)
    try {
      const respuesta = await api.get('/')
      setPrueba({ ok: true, url: api.getUri({ url: '/' }), estado: respuesta.status, recursos: Object.keys(respuesta.data) })
    } catch {
      setPrueba({ ok: false })
    } finally {
      setProbando(false)
    }
  }

  return (
    <>
      <h1 className="view-title">Estructura de React</h1>

      <div className="estructura-columnas">
        <Tarjeta titulo="Árbol de frontend/src">
          <p>Generado por Vite con import.meta.glob: son los archivos reales del proyecto.</p>
          <ul className="arbol">
            <li>
              <span className="arbol-carpeta">📁 src/</span>
              <ul>
                {Object.entries(arbol.carpetas).map(([carpeta, nodo]) => (
                  <NodoArbol key={carpeta} nombre={carpeta} nodo={nodo} ruta={`${carpeta}/`} />
                ))}
                {arbol.archivos.map((archivo) => (
                  <li key={archivo.ruta} className={pedidos.includes(archivo.ruta) ? 'arbol-pedido' : ''}>
                    📄 {archivo.nombre}
                    {pedidos.includes(archivo.ruta) && <span className="arbol-etiqueta arbol-guia">pide la guía</span>}
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </Tarjeta>

        <div>
          <Tarjeta titulo="Archivos que pide la guía">
            <div className="table-scroll">
              <table className="regla-igv">
                <thead>
                  <tr>
                    <th>Archivo</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((ruta) => {
                    const total = lineas(fuentes[`/src/${ruta}`])
                    return (
                      <tr key={ruta}>
                        <td><code>src/{ruta}</code></td>
                        <td>{total === 0 ? 'Creado, vacío' : `Creado, ${total} líneas`}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="regla-nota">
              ProductosPage.jsx ya tenía la pantalla de productos de las semanas 11 y 12, por eso no está vacío.
            </p>
          </Tarjeta>

          <Tarjeta titulo="src/api.js">
            <pre className="codigo">{contenidoApi.trim()}</pre>
            <p>
              Configuración activa: baseURL <code>{api.defaults.baseURL}</code> · timeout{' '}
              <code>{api.defaults.timeout} ms</code>
            </p>
            <button type="button" className="btn-guardar" onClick={probarInstancia} disabled={probando}>
              {probando ? 'Probando...' : 'Probar la instancia (GET /)'}
            </button>
            {prueba && prueba.ok && (
              <p className="regla-bien">
                ✔ {prueba.url} respondió HTTP {prueba.estado}. Recursos: {prueba.recursos.join(', ')}.
              </p>
            )}
            {prueba && !prueba.ok && (
              <p className="regla-mal">✘ La API no respondió. Ejecute python manage.py runserver en la carpeta src.</p>
            )}
          </Tarjeta>
        </div>
      </div>

      <h2 className="subtitulo-seccion">¿Qué va en cada lugar?</h2>
      <div className="reglas-demos">
        <Tarjeta titulo="components/">
          <p>
            Piezas <strong>pequeñas y reutilizables</strong> que reciben datos por props y no saben de qué pantalla
            vienen: una tarjeta, un formulario, una lista. Se usan en varias páginas.
          </p>
          <p className="regla-nota">Ejemplo: ProductoCard.jsx será la tarjeta de un producto.</p>
        </Tarjeta>

        <Tarjeta titulo="pages/">
          <p>
            <strong>Pantallas completas</strong>, una por ruta del menú. Piden los datos a la API y combinan
            componentes para armar la vista.
          </p>
          <ul className="modulos-pantallas">
            {paginasConComponentes.map((pagina) => (
              <li key={pagina.nombre}>{pagina.nombre} usa {pagina.usa.join(', ')}</li>
            ))}
          </ul>
        </Tarjeta>

        <Tarjeta titulo="api.js">
          <p>
            Crea <strong>una sola instancia de Axios</strong> con la baseURL de Django y el timeout. Cada pantalla
            escribe solo api.get('productos/'); si cambia el servidor, se edita un único archivo.
          </p>
          <p className="regla-nota">
            Hoy la importan {paginasConApi.length} páginas: {paginasConApi.map((pagina) => pagina.ruta.replace('pages/', '')).join(', ')}.
          </p>
        </Tarjeta>
      </div>
    </>
  )
}

export default EstructuraReactPage
