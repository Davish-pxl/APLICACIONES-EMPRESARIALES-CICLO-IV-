import { useEffect, useState } from 'react'
import api from '../api'

function MisPedidos({ active }) {
  const [pedidos, setPedidos] = useState([])
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    if (!active) return

    api.get('/pedidos/')
      .then((respuesta) => {
        setPedidos(respuesta.data)
        setMensaje('')
      })
      .catch((error) => {
        if (error.response?.status !== 401) {
          setMensaje('No se pudieron cargar los pedidos.')
        }
      })
  }, [active])

  return (
    <section>
      <h1 className="view-title">Mis pedidos</h1>
      {mensaje && <p>{mensaje}</p>}
      {pedidos.length === 0 && !mensaje && <p>No hay pedidos disponibles.</p>}
      {pedidos.map((pedido) => (
        <article key={pedido.id}>
          <strong>Pedido #{pedido.id}</strong>
          <span> - {pedido.estado}</span>
          <span> - Total: S/ {pedido.total}</span>
        </article>
      ))}
    </section>
  )
}

export default MisPedidos
