import FormularioProducto from '../components/FormularioProducto'
import ListaProductos from '../components/ListaProductos'
import Tarjeta from '../components/Tarjeta'

function ProductosView({ listaProductos, onAgregarProducto }) {
  return (
    <>
      <h1 className="view-title">Listado de Productos</h1>
      <Tarjeta titulo="Registrar nuevo producto">
        <FormularioProducto onAgregar={onAgregarProducto} />
      </Tarjeta>
      <ListaProductos productos={listaProductos} />
    </>
  )
}

export default ProductosView
