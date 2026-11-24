import { useEffect, useState } from 'react'
import './App.css'
import { categorias, pedidos, productos, productosIndependientes } from './datos'
import AppLayout from './components/AppLayout'
import CategoriasPage from './pages/CategoriasPage'
import CategoriasApiPage from './pages/CategoriasApiPage'
import CatalogoGeneralPage from './pages/CatalogoGeneralPage'
import PedidosPage from './pages/PedidosPage'
import PresupuestoPage from './pages/PresupuestoPage'
import ProductosPage from './pages/ProductosPage'
import TipoComercioPage from './pages/TipoComercioPage'
import ModulosRolesPage from './pages/ModulosRolesPage'
import RequisitosPage from './pages/RequisitosPage'
import ArquitecturaPage from './pages/ArquitecturaPage'
import ReglasNegocioPage from './pages/ReglasNegocioPage'
import EstructuraDjangoPage from './pages/EstructuraDjangoPage'
import EstructuraReactPage from './pages/EstructuraReactPage'
import RutasPage from './pages/RutasPage'

const groups = [
  {
    label: 'Gestión',
    items: [
      { path: '/productos', label: 'Productos', component: ProductosPage },
      { path: '/categorias', label: 'Categorías', component: CategoriasPage },
      { path: '/pedidos', label: 'Pedidos', component: PedidosPage },
      { path: '/presupuesto', label: 'Presupuesto e IGV', component: PresupuestoPage },
      { path: '/catalogo-general', label: 'Catálogo general', component: CatalogoGeneralPage },
    ],
  },
  {
    label: 'API',
    items: [
      { path: '/categorias-api', label: 'Categorías (API)', component: CategoriasApiPage },
    ],
  },
  {
    label: 'Semana 13',
    items: [
      { path: '/s13-tipo-comercio', label: 'Ej. 1 · Tipo de comercio', component: TipoComercioPage },
      { path: '/s13-modulos-roles', label: 'Ej. 2 · Módulos y roles', component: ModulosRolesPage },
      { path: '/s13-requisitos', label: 'Ej. 3 · Requisitos', component: RequisitosPage },
      { path: '/s13-arquitectura', label: 'Ej. 4 · Arquitectura y flujo', component: ArquitecturaPage },
      { path: '/s13-reglas', label: 'Ej. 5 · Reglas de negocio', component: ReglasNegocioPage },
      { path: '/s13-apps-django', label: 'Ej. 6 · Apps de Django', component: EstructuraDjangoPage },
      { path: '/s13-estructura-react', label: 'Ej. 7 · Estructura de React', component: EstructuraReactPage },
      { path: '/s13-rutas', label: 'Ej. 8 · Mapa de rutas', component: RutasPage },
    ],
  },
]

const views = groups.flatMap((group) => group.items)

function getCurrentPath() {
  const path = window.location.hash.slice(1)
  return views.some((view) => view.path === path) ? path : '/productos'
}

function App() {
  const [currentPath, setCurrentPath] = useState(getCurrentPath)
  const [listaProductos, setListaProductos] = useState(productos)
  const [listaCategorias, setListaCategorias] = useState(categorias)

  useEffect(() => {
    function updatePath() {
      setCurrentPath(getCurrentPath())
    }

    window.addEventListener('hashchange', updatePath)
    return () => window.removeEventListener('hashchange', updatePath)
  }, [])

  function agregarProducto(nuevo) {
    const siguienteId = Math.max(0, ...listaProductos.map((producto) => producto.id)) + 1
    setListaProductos([...listaProductos, { id: siguienteId, ...nuevo }])
  }

  function agregarCategoria(nueva) {
    const siguienteId = Math.max(0, ...listaCategorias.map((categoria) => categoria.id)) + 1
    setListaCategorias([...listaCategorias, { id: siguienteId, ...nueva, productos: [] }])
  }

  const currentLabel = views.find((view) => view.path === currentPath).label

  useEffect(() => {
    document.title = `${currentLabel} — Utilería`
  }, [currentLabel])

  return (
    <AppLayout groups={groups} currentPath={currentPath} currentLabel={currentLabel}>
      <main className="view-container">
        {views.map(({ path, component: View }) => (
          <section key={path} className="view-panel" hidden={currentPath !== path}>
            <View
              active={currentPath === path}
              listaProductos={listaProductos}
              listaCategorias={listaCategorias}
              pedidos={pedidos}
              productosIndependientes={productosIndependientes}
              onAgregarProducto={agregarProducto}
              onAgregarCategoria={agregarCategoria}
            />
          </section>
        ))}
      </main>
    </AppLayout>
  )
}

export default App
