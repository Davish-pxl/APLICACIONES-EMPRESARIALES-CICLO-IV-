import { productos } from '../datos'
import TarjetaProducto from '../components/TarjetaProducto'

function GuiadaView() {
  const precioBase = 45.5
  const porcentajeIGV = 0.18

  return (
    <>
      <header className="app-header">
        <h1 className="view-title">Sistema de Gestión Empresarial - Utilería</h1>
      </header>

      <div className="card-calculo">
        <p><strong>Precio base del producto:</strong> S/ {precioBase.toFixed(2)}</p>
        <p><strong>Precio total con IGV (18%):</strong> S/ {(precioBase * (1 + porcentajeIGV)).toFixed(2)}</p>
      </div>

      <h2 className="subtitulo-seccion">Componente TarjetaProducto</h2>
      <ul className="lista-productos">
        <TarjetaProducto
          nombre={productos[0].nombre}
          codigo={productos[0].codigo}
          precio={productos[0].precio}
          stock={productos[0].stock}
        />
        <TarjetaProducto nombre="Corrector Líquido" codigo="PROD006" precio="3.50" />
      </ul>
    </>
  )
}

export default GuiadaView
