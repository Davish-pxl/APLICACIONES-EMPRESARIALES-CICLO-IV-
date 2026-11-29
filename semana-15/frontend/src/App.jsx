import { useEffect, useState } from 'react'
import './App.css'
import { categorias, pedidos, productos, productosIndependientes } from './datos'
import AppLayout from './components/AppLayout'
import CategoriasView from './views/CategoriasView'
import CatalogoGeneralView from './views/CatalogoGeneralView'
import GuiadaView from './views/GuiadaView'
import PedidosView from './views/PedidosView'
import PresupuestoView from './views/PresupuestoView'
import PracticaView from './views/PracticaView'
import ProductosView from './views/ProductosView'
import ListaPractica from './practica/ListaPractica' // ejercicio 4 lab 12
import ProductosPage from './pages/ProductosPage' // ejercicio 7 lab 14
import Login from './pages/Login'
import MisPedidos from './pages/MisPedidos'

const groups = [
  {
    label: 'Gestión',
    items: [
      { path: '/login', label: 'Iniciar sesión', component: Login },
      { path: '/mis-pedidos', label: 'Mis pedidos', component: MisPedidos },
      { path: '/productos', label: 'Productos', component: ProductosView },
      { path: '/catalogo-api', label: 'Catálogo (API)', component: ProductosPage },
      { path: '/pedidos', label: 'Pedidos', component: PedidosView },
      { path: '/presupuesto', label: 'Presupuesto e IGV', component: PresupuestoView },
      { path: '/catalogo-general', label: 'Catálogo general', component: CatalogoGeneralView },
      { path: '/categorias', label: 'Categorías', component: CategoriasView },
    ],
  },
  {
    label: 'Prácticas',
    items: [
      { path: '/practica-s12', label: 'Práctica S12', component: ListaPractica },
      { path: '/practica', label: 'Práctica S11', component: PracticaView },
      { path: '/guiada', label: 'Parte guiada', component: GuiadaView },
    ],
  },
]

const views = groups.flatMap((group) => group.items)

function getCurrentPath() {
  const path = window.location.hash.slice(1)
  return views.some((view) => view.path === path) ? path : '/practica-s12'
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
