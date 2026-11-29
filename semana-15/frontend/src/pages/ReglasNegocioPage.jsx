import { useEffect, useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

const reglas = [
  {
    regla: 'El precio se lee de la base de datos, no del navegador.',
    donde: 'Django',
    evita: 'Que alguien edite la petición y compre un cuaderno de S/ 6.00 a S/ 0.10.',
    codigo: 'views.py: precio_unitario=producto.precio',
  },
  {
    regla: 'La cantidad no puede superar el stock; se descuenta con F() dentro de transaction.atomic().',
    donde: 'Django (React solo avisa)',
    evita: 'Vender lo que no hay y dejar el stock en negativo cuando dos clientes compran la última unidad a la vez.',
    codigo: 'views.py: filter(stock__gte=cantidad).update(stock=F("stock") - cantidad)',
  },
  {
    regla: 'El dinero usa DecimalField y Decimal, nunca float.',
    donde: 'Django',
    evita: 'Errores de redondeo en totales e IGV (0.1 + 0.2 = 0.30000000000000004).',
    codigo: 'models.py: precio = models.DecimalField(max_digits=10, decimal_places=2)',
  },
  {
    regla: 'Los datos de tarjeta no pasan por el servidor; solo se guarda el token de la pasarela.',
    donde: 'React (formulario de la pasarela) y Django (guarda el token)',
    evita: 'Robo de tarjetas si se filtra la base de datos y responsabilidad legal (PCI-DSS).',
    codigo: 'ComprobantePago guarda serie y monto, nunca la tarjeta',
  },
  {
    regla: 'Carrito no es pedido: el carrito vive en React; el pedido existe cuando Django lo guarda.',
    donde: 'React (carrito) y Django (pedido)',
    evita: 'Descontar stock o cobrar por productos que el cliente solo estaba mirando.',
    codigo: 'Carrito: useState en React · Pedido: Pedido.objects.create()',
  },
]

function enCentimos(precio) {
  return Math.round(Number(precio) * 100)
}

function formatoSoles(centimos) {
  return `S/ ${(centimos / 100).toFixed(2)}`
}

function ReglasNegocioPage({ active }) {
  const [productos, setProductos] = useState([])
  const [error, setError] = useState(false)
  const [productoId, setProductoId] = useState('')
  const [precioNavegador, setPrecioNavegador] = useState('0.10')
  const [cantidad, setCantidad] = useState(3)
  const [carrera, setCarrera] = useState(null)
  const [carrito, setCarrito] = useState([])
  const [stockConsultado, setStockConsultado] = useState(null)

  useEffect(() => {
    if (!active || productos.length > 0) return

    api.get('/productos/')
      .then((respuesta) => {
        setProductos(respuesta.data)
        if (respuesta.data.length > 0) setProductoId(String(respuesta.data[0].id))
      })
      .catch(() => setError(true))
  }, [active, productos.length])

  const producto = productos.find((item) => String(item.id) === productoId)

  function simularCarrera() {
    const stockInicial = producto.stock
    const pedidoPorCliente = stockInicial

    const soloReact = stockInicial - pedidoPorCliente * 2

    let stockDjango = stockInicial
    const resultadosDjango = ['Cliente A', 'Cliente B'].map((cliente) => {
      if (stockDjango >= pedidoPorCliente) {
        stockDjango -= pedidoPorCliente
        return `${cliente}: pedido aceptado`
      }
      return `${cliente}: rechazado (stock insuficiente)`
    })

    setCarrera({ stockInicial, pedidoPorCliente, soloReact, stockDjango, resultadosDjango })
  }

  function agregarAlCarrito() {
    setCarrito([...carrito, { id: carrito.length + 1, nombre: producto.nombre, precio: producto.precio }])
    setStockConsultado(null)
  }

  async function consultarStock() {
    const respuesta = await api.get(`/productos/${producto.id}/`)
    setStockConsultado(respuesta.data.stock)
  }

  const igvPorProducto = productos.map((item) => ({
    id: item.id,
    nombre: item.nombre,
    precio: item.precio,
    conFloat: Number(item.precio) * 0.18,
    conCentimos: Math.round(enCentimos(item.precio) * 18 / 100),
  }))
  const tieneErrorFloat = (valor) => String(valor).length > 6
  const erroresFloat = igvPorProducto.filter((fila) => tieneErrorFloat(fila.conFloat)).length

  return (
    <>
      <h1 className="view-title">Reglas de negocio y errores comunes</h1>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Regla</th>
                <th>Dónde se aplica</th>
                <th>Qué error evita</th>
              </tr>
            </thead>
            <tbody>
              {reglas.map((fila, indice) => (
                <tr key={fila.regla}>
                  <td><strong>{indice + 1}</strong></td>
                  <td>
                    {fila.regla}
                    <code className="regla-codigo">{fila.codigo}</code>
                  </td>
                  <td><span className="regla-donde">{fila.donde}</span></td>
                  <td>{fila.evita}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2 className="subtitulo-seccion">Demostraciones con los productos de la API</h2>

      {error && (
        <p className="api-message api-message-error" role="alert">
          No se pudo conectar con la API. Ejecute python manage.py runserver en la carpeta src.
        </p>
      )}

      {producto && (
        <>
          <label className="form-campo regla-selector">
            Producto de prueba
            <select value={productoId} onChange={(evento) => { setProductoId(evento.target.value); setCarrera(null); setStockConsultado(null) }}>
              {productos.map((item) => (
                <option key={item.id} value={item.id}>{item.nombre} — S/ {item.precio} (stock {item.stock})</option>
              ))}
            </select>
          </label>

          <div className="reglas-demos">
            <Tarjeta titulo="1. Precio de la base de datos">
              <p>Alguien modifica la petición desde el navegador y envía otro precio:</p>
              <div className="regla-campos">
                <label className="form-campo">
                  Precio enviado por el navegador
                  <input type="number" step="0.01" min="0" value={precioNavegador} onChange={(evento) => setPrecioNavegador(evento.target.value)} />
                </label>
                <label className="form-campo">
                  Cantidad
                  <input type="number" min="1" value={cantidad} onChange={(evento) => setCantidad(Math.max(1, Number(evento.target.value)))} />
                </label>
              </div>
              <p className="regla-mal">✘ Si Django confiara en el navegador: {formatoSoles(enCentimos(precioNavegador) * cantidad)}</p>
              <p className="regla-bien">✔ Django usa el precio de la BD (S/ {producto.precio}): {formatoSoles(enCentimos(producto.precio) * cantidad)}</p>
            </Tarjeta>

            <Tarjeta titulo="2. Stock: dos clientes a la vez">
              <p>
                Stock actual: <strong>{producto.stock}</strong>. Dos clientes abren la tienda al mismo tiempo y cada uno
                pide {producto.stock} unidades. En los dos navegadores React ve stock suficiente.
              </p>
              <button type="button" className="btn-guardar" onClick={simularCarrera}>Simular</button>
              {carrera && (
                <>
                  <p className="regla-mal">✘ Solo validado en React: ambos pedidos pasan y el stock queda en {carrera.soloReact}.</p>
                  <p className="regla-bien">
                    ✔ Validado en Django (stock__gte + F()): {carrera.resultadosDjango.join(' · ')}. Stock final: {carrera.stockDjango}.
                  </p>
                </>
              )}
            </Tarjeta>

            <Tarjeta titulo="3. Dinero: Decimal y no float">
              <p>
                <span className="regla-mal">✘ float: 0.1 + 0.2 = {String(0.1 + 0.2)}</span>
                {' · '}
                <span className="regla-bien">✔ Decimal: 0.10 + 0.20 = 0.30</span>
              </p>
              <p>IGV (18 %) de cada producto de la API:</p>
              <table className="regla-igv">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Con float</th>
                    <th>Con Decimal</th>
                  </tr>
                </thead>
                <tbody>
                  {igvPorProducto.map((fila) => (
                    <tr key={fila.id}>
                      <td>{fila.nombre} (S/ {fila.precio})</td>
                      <td className={tieneErrorFloat(fila.conFloat) ? 'regla-mal' : ''}>{String(fila.conFloat)}</td>
                      <td className="regla-bien">{(fila.conCentimos / 100).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="regla-nota">{erroresFloat} de {igvPorProducto.length} cálculos con float salen con decimales falsos.</p>
            </Tarjeta>

            <Tarjeta titulo="4. Datos de tarjeta">
              <p>Lo que envía React a cada destino al pagar:</p>
              <div className="regla-campos">
                <div>
                  <small>A la pasarela (directo)</small>
                  <pre className="regla-json">{'{\n  "card_number": "4111 •••• •••• 1111",\n  "cvv": "•••",\n  "expiration": "12/28"\n}'}</pre>
                </div>
                <div>
                  <small>A Django (/api/pagos/)</small>
                  <pre className="regla-json">{`{\n  "pedido": 15,\n  "token": "tok_live_8Fh2...",\n  "monto": "${(enCentimos(producto.precio) * cantidad / 100).toFixed(2)}"\n}`}</pre>
                </div>
              </div>
              <p className="regla-bien">✔ Django nunca recibe el número de tarjeta, solo el token.</p>
            </Tarjeta>

            <Tarjeta titulo="5. Carrito no es pedido">
              <p>Agregue el producto al carrito y vuelva a consultar el stock en Django:</p>
              <div className="regla-acciones">
                <button type="button" className="btn-guardar" onClick={agregarAlCarrito}>Agregar al carrito</button>
                <button type="button" className="btn-secundario" onClick={consultarStock}>Consultar stock en Django</button>
              </div>
              <p>Carrito (estado de React): <strong>{carrito.length}</strong> unidades{carrito.length > 0 && ` de ${carrito[carrito.length - 1].nombre}`}</p>
              {stockConsultado !== null && (
                <p className="regla-bien">✔ Stock en la base de datos: {stockConsultado}. No cambió, porque el carrito todavía no es un pedido.</p>
              )}
            </Tarjeta>
          </div>
        </>
      )}

      <Tarjeta titulo="¿Por qué el stock no puede controlarse solo en React?">
        <p>
          React se ejecuta en el navegador de cada cliente, que es un lugar que la tienda no controla: cualquiera
          puede cambiar el código con las herramientas del navegador o enviar la petición directamente con Postman,
          saltándose la validación.
        </p>
        <p>
          Además, cada navegador tiene su propia copia del stock, que pudo quedar vieja hace unos segundos. Si dos
          clientes compran la última unidad a la vez, los dos ven "1 disponible" y los dos pasan la validación de
          React. Solo Django tiene el dato real en la base de datos y puede comprobarlo y descontarlo en una sola
          operación atómica (transaction.atomic() con F()), de modo que el segundo pedido sea rechazado.
        </p>
      </Tarjeta>
    </>
  )
}

export default ReglasNegocioPage
