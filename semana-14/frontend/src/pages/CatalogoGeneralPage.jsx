import ListaProductos from '../components/ListaProductos'

function CatalogoGeneralPage({ productosIndependientes }) {
  return (
    <>
      <h1 className="view-title investigation-title">
        Entidad 1: Catálogo General de Productos
      </h1>
      <ListaProductos
        productos={productosIndependientes}
        limiteUltimas={4}
        mensajeVacio="No hay registros de productos independientes en el sistema."
      />
    </>
  )
}

export default CatalogoGeneralPage
