import DetallePedido from '../components/DetallePedido'

function PedidosView({ pedidos }) {
  return (
    <>
      <h1 className="view-title">Listado de Pedidos y Detalles</h1>
      {pedidos.map((pedido) => (
        <DetallePedido key={pedido.id} pedido={pedido} />
      ))}
    </>
  )
}

export default PedidosView
