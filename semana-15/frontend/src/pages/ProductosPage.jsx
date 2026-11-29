import { useEffect, useState } from 'react'
import api from '../api'

function ProductosPage() {
  // Estado: la lista de productos, si está cargando y si hubo error
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // useEffect con [] se ejecuta una sola vez, al abrir la pantalla
  useEffect(() => {
    api
      .get('/productos/') // GET http://127.0.0.1:8000/api/productos/
      .then((respuesta) => setProductos(respuesta.data))
      .catch(() => setError('No se pudo cargar el catálogo. ¿Está encendido el servidor de Django?'))
      .finally(() => setCargando(false))
  }, [])

  if (cargando) return <p>Cargando productos...</p>
  if (error) return <p>{error}</p>

  return (
    <>
      <h1 className="view-title">Catálogo de productos</h1>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Activo</th>
              </tr>
            </thead>
            <tbody>
              {/* map() dibuja una fila por producto; key ayuda a React a identificar cada fila */}
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td>{producto.id}</td>
                  <td>{producto.nombre}</td>
                  <td>S/ {producto.precio}</td>
                  <td>{producto.stock}</td>
                  <td>{producto.activo ? 'Sí' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default ProductosPage