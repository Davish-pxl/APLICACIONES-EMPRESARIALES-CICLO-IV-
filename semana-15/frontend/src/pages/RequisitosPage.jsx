import { useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

async function verificarListado() {
  const respuesta = await api.get('/productos/')
  const ok = respuesta.status === 200 && Array.isArray(respuesta.data)
  return { ok, detalle: `HTTP ${respuesta.status}, ${respuesta.data.length} productos` }
}

async function verificarBusqueda() {
  const termino = 'col'
  const respuesta = await api.get('/productos/', { params: { search: termino } })
  const coinciden = respuesta.data.every((producto) =>
    `${producto.nombre} ${producto.codigo}`.toLowerCase().includes(termino),
  )
  return { ok: coinciden, detalle: `?search=${termino} devolvió ${respuesta.data.length} productos, todos coinciden: ${coinciden ? 'sí' : 'no'}` }
}

async function verificarOrden() {
  const respuesta = await api.get('/productos/', { params: { ordering: 'precio' } })
  const precios = respuesta.data.map((producto) => Number(producto.precio))
  const ordenado = precios.every((precio, indice) => indice === 0 || precios[indice - 1] <= precio)
  return { ok: ordenado, detalle: `Precios recibidos: ${precios.join(', ')}` }
}

async function verificarRendimiento() {
  const inicio = performance.now()
  await api.get('/productos/')
  const milisegundos = Math.round(performance.now() - inicio)
  return { ok: milisegundos < 500, detalle: `Respondió en ${milisegundos} ms (límite: 500 ms)` }
}

async function verificarDecimal() {
  const respuesta = await api.get('/productos/')
  const formatoDecimal = /^\d+\.\d{2}$/
  const correctos = respuesta.data.filter((producto) => formatoDecimal.test(String(producto.precio)))
  return {
    ok: correctos.length === respuesta.data.length,
    detalle: `${correctos.length} de ${respuesta.data.length} precios llegan como Decimal con 2 decimales`,
  }
}

const funcionales = [
  {
    id: 'RF-01',
    descripcion: 'Listar los productos con código, nombre, precio, stock y categoría.',
    prioridad: 'Alta',
    criterio: 'GET /api/productos/ responde 200 con una lista de productos.',
    verificar: verificarListado,
  },
  {
    id: 'RF-02',
    descripcion: 'Buscar productos por nombre o código.',
    prioridad: 'Alta',
    criterio: 'GET /api/productos/?search=col devuelve solo productos cuyo nombre o código contiene "col".',
    verificar: verificarBusqueda,
  },
  {
    id: 'RF-03',
    descripcion: 'Ordenar el catálogo por precio.',
    prioridad: 'Media',
    criterio: 'GET /api/productos/?ordering=precio devuelve los precios de menor a mayor.',
    verificar: verificarOrden,
  },
  {
    id: 'RF-04',
    descripcion: 'Agregar y quitar productos del carrito.',
    prioridad: 'Alta',
    criterio: 'Al cambiar la cantidad de un producto, el total del carrito se recalcula al instante.',
    pendiente: 'S15',
  },
  {
    id: 'RF-05',
    descripcion: 'Registrar un pedido con varios productos.',
    prioridad: 'Alta',
    criterio: 'POST /api/pedidos/ responde 201 y crea el Pedido con sus DetallePedido en estado Pendiente.',
    pendiente: 'S15',
  },
]

const noFuncionales = [
  {
    id: 'RNF-01',
    descripcion: 'Rendimiento del catálogo.',
    prioridad: 'Alta',
    criterio: 'GET /api/productos/ responde en menos de 500 ms.',
    verificar: verificarRendimiento,
  },
  {
    id: 'RNF-02',
    descripcion: 'Exactitud del dinero.',
    prioridad: 'Alta',
    criterio: 'Todos los precios se guardan con DecimalField y llegan con exactamente 2 decimales (por ejemplo "1.50").',
    verificar: verificarDecimal,
  },
  {
    id: 'RNF-03',
    descripcion: 'Seguridad de la administración.',
    prioridad: 'Alta',
    criterio: 'POST, PUT o DELETE en /api/productos/ sin token de administrador responde 401 o 403.',
    pendiente: 'S15',
  },
  {
    id: 'RNF-04',
    descripcion: 'Adaptable a celulares.',
    prioridad: 'Media',
    criterio: 'A 375 px de ancho el panel se usa sin desplazamiento horizontal (DevTools → modo dispositivo).',
    manual: true,
  },
  {
    id: 'RNF-05',
    descripcion: 'Calidad del código.',
    prioridad: 'Media',
    criterio: 'python manage.py check, npm run lint y npm run build terminan sin errores.',
    manual: true,
  },
]

const todos = [...funcionales, ...noFuncionales]

function TablaRequisitos({ requisitos, resultados }) {
  function estado(requisito) {
    if (requisito.pendiente) return <span className="requisito-estado requisito-pendiente">Se implementa en {requisito.pendiente}</span>
    if (requisito.manual) return <span className="requisito-estado requisito-pendiente">Verificación manual</span>

    const resultado = resultados[requisito.id]
    if (!resultado) return <span className="requisito-estado">Sin verificar</span>
    if (resultado.cargando) return <span className="requisito-estado">Verificando...</span>

    return (
      <span className={`requisito-estado ${resultado.ok ? 'requisito-ok' : 'requisito-falla'}`}>
        {resultado.ok ? '✔ Cumple' : '✘ No cumple'}
        <small>{resultado.detalle}</small>
      </span>
    )
  }

  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Descripción</th>
              <th>Prioridad</th>
              <th>Criterio de aceptación</th>
              <th>Verificación</th>
            </tr>
          </thead>
          <tbody>
            {requisitos.map((requisito) => (
              <tr key={requisito.id}>
                <td className="requisito-id"><strong>{requisito.id}</strong></td>
                <td>{requisito.descripcion}</td>
                <td>
                  <span className={`requisito-prioridad requisito-prioridad-${requisito.prioridad.toLowerCase()}`}>
                    {requisito.prioridad}
                  </span>
                </td>
                <td>{requisito.criterio}</td>
                <td>{estado(requisito)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RequisitosPage() {
  const [resultados, setResultados] = useState({})
  const [verificando, setVerificando] = useState(false)

  async function verificarTodos() {
    setVerificando(true)
    const automaticos = todos.filter((requisito) => requisito.verificar)

    setResultados(Object.fromEntries(automaticos.map((requisito) => [requisito.id, { cargando: true }])))

    for (const requisito of automaticos) {
      let resultado
      try {
        resultado = await requisito.verificar()
      } catch {
        resultado = { ok: false, detalle: 'La API no respondió. ¿Está corriendo python manage.py runserver?' }
      }
      setResultados((anteriores) => ({ ...anteriores, [requisito.id]: resultado }))
    }

    setVerificando(false)
  }

  const verificados = Object.values(resultados).filter((resultado) => resultado.ok).length
  const automaticos = todos.filter((requisito) => requisito.verificar).length

  return (
    <>
      <h1 className="view-title">Requisitos de Utilería</h1>

      <Tarjeta titulo="Verificar contra la API de Django">
        <p>
          Un requisito bien escrito se puede comprobar. Este botón ejecuta los criterios de aceptación que se pueden
          medir contra la API en este momento.
        </p>
        <div className="requisitos-acciones">
          <button type="button" className="btn-guardar" onClick={verificarTodos} disabled={verificando}>
            {verificando ? 'Verificando...' : 'Verificar requisitos'}
          </button>
          {Object.keys(resultados).length > 0 && !verificando && (
            <span className="requisito-resumen">{verificados} de {automaticos} requisitos automáticos cumplen</span>
          )}
        </div>
      </Tarjeta>

      <h2 className="subtitulo-seccion">Requisitos funcionales</h2>
      <TablaRequisitos requisitos={funcionales} resultados={resultados} />

      <h2 className="subtitulo-seccion">Requisitos no funcionales</h2>
      <TablaRequisitos requisitos={noFuncionales} resultados={resultados} />

      <Tarjeta titulo="¿Cuál es la diferencia?">
        <p>
          Un requisito <strong>funcional</strong> dice <em>qué hace</em> el sistema: una acción que el usuario puede
          ver, como listar, buscar u ordenar productos o registrar un pedido. Si falta, al sistema le falta una función.
        </p>
        <p>
          Un requisito <strong>no funcional</strong> dice <em>qué tan bien</em> lo hace: rapidez, seguridad,
          exactitud, adaptación al celular o calidad. El sistema puede listar productos (funcional), pero si tarda
          10 segundos no cumple el no funcional de rendimiento.
        </p>
      </Tarjeta>

      <Tarjeta titulo="Reescribir: “El sistema debe ser rápido y seguro”">
        <p>
          Es vago porque no dice <em>qué tan</em> rápido ni <em>seguro frente a qué</em>, así que nadie puede
          comprobar si se cumple. Se reescribe como dos requisitos medibles:
        </p>
        <div className="requisitos-reescritos">
          <div className="requisito-reescrito">
            <span className="requisito-prioridad requisito-prioridad-alta">Rápido → RNF-01</span>
            <p>El listado de productos (GET /api/productos/) responde en menos de 500 ms.</p>
            <small>Se comprueba midiendo el tiempo de la petición.</small>
          </div>
          <div className="requisito-reescrito">
            <span className="requisito-prioridad requisito-prioridad-alta">Seguro → RNF-03</span>
            <p>Crear, modificar o eliminar productos sin token de administrador responde 401 o 403.</p>
            <small>Se comprueba enviando la petición sin token y revisando el código de estado.</small>
          </div>
        </div>
      </Tarjeta>
    </>
  )
}

export default RequisitosPage
