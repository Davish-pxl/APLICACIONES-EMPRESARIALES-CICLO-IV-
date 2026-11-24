import FormularioCategoria from '../components/FormularioCategoria'
import ListaCategorias from '../components/ListaCategorias'
import Tarjeta from '../components/Tarjeta'

function CategoriasPage({ listaCategorias, onAgregarCategoria }) {
  return (
    <>
      <h1 className="view-title investigation-title">Entidad 2: Categorías de Inventario</h1>
      <Tarjeta titulo="Registrar nueva categoría">
        <FormularioCategoria onAgregar={onAgregarCategoria} />
      </Tarjeta>
      <ListaCategorias categorias={listaCategorias} />
    </>
  )
}

export default CategoriasPage
