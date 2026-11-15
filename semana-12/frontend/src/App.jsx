import { useEffect, useState } from 'react'
import './App.css'
import { categorias, pedidos, productos, productosIndependientes } from './datos'
import CategoriasView from './views/CategoriasView'
import CatalogoGeneralView from './views/CatalogoGeneralView'
import GuiadaView from './views/GuiadaView'
import PedidosView from './views/PedidosView'
import PresupuestoView from './views/PresupuestoView'
import PracticaView from './views/PracticaView'
import ProductosView from './views/ProductosView'
import ListaPractica from './practica/ListaPractica' // ejercicio 4 lab 12

const views = [
  { path: '/practica-s12', label: 'Práctica S12', component: ListaPractica }, //Crea una nueva navegación para lab 12
  { path: '/practica', label: 'Práctica S11', component: PracticaView },
  { path: '/guiada', label: 'Parte guiada', component: GuiadaView },
  { path: '/productos', label: 'Productos', component: ProductosView },
  { path: '/pedidos', label: 'Pedidos', component: PedidosView },
  { path: '/presupuesto', label: 'Presupuesto e IGV', component: PresupuestoView },
  { path: '/catalogo-general', label: 'Catálogo general', component: CatalogoGeneralView },
  { path: '/categorias', label: 'Categorías', component: CategoriasView },
]

function getCurrentPath() {
  const path = window.location.hash.slice(1)
  return views.some((view) => view.path === path) ? path : views[0].path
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

  return (
    <div className="app-shell">
      <header className="app-topbar">
        <div className="app-topbar-content">
          <div className="app-brand">Sistema de Gestión Empresarial - Utilería</div>
          <nav className="app-navigation" aria-label="Secciones principales">
            {views.map((view) => (
              <a
                key={view.path}
                href={`#${view.path}`}
                className="app-navigation-link"
                aria-current={currentPath === view.path ? 'page' : undefined}
              >
                {view.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="container view-container">
        {views.map(({ path, component: View }) => (
          <section key={path} className="view-panel" hidden={currentPath !== path}>
            <View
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
    </div>
  )
}

export default App
