import { useEffect, useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

const tiposComercio = [
  {
    tipo: 'B2C',
    nombre: 'Business to Consumer',
    quien: 'Una empresa vende directamente al consumidor final',
    ejemplo: 'Tai Loy (tailoy.com.pe): la cadena de librerías vende en línea útiles escolares y de oficina a padres de familia y estudiantes',
  },
  {
    tipo: 'B2B',
    nombre: 'Business to Business',
    quien: 'Una empresa vende a otra empresa, por volumen y con factura',
    ejemplo: 'Artesco: el fabricante peruano de útiles vende al por mayor a librerías, distribuidoras y colegios',
  },
  {
    tipo: 'C2C',
    nombre: 'Consumer to Consumer',
    quien: 'Una persona vende a otra persona; la plataforma solo pone el espacio',
    ejemplo: 'Mercado Libre Perú: una persona vende a otra su calculadora científica o sus libros escolares usados',
  },
]

const canales = [
  {
    canal: 'Web',
    uso: 'El panel y la tienda en React consumen la API con Axios (api.js).',
  },
  {
    canal: 'Móvil',
    uso: 'Una app Android o iOS pide los mismos productos y registra los mismos pedidos con HTTP y JSON.',
  },
  {
    canal: 'Redes sociales',
    uso: 'Un catálogo de WhatsApp Business, Instagram o Facebook muestra los productos de la API y enlaza a la web para comprar.',
  },
]

const rutasCompartidas = ['/api/productos/', '/api/categorias/', '/api/pedidos/']

function TipoComercioPage({ active }) {
  const [totalProductos, setTotalProductos] = useState(null)
  const [errorApi, setErrorApi] = useState(false)

  useEffect(() => {
    if (!active || totalProductos !== null) return

    api.get('/productos/')
      .then((respuesta) => setTotalProductos(respuesta.data.length))
      .catch(() => setErrorApi(true))
  }, [active, totalProductos])

  return (
    <>
      <h1 className="view-title">Tipo de comercio y canales</h1>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Quién vende a quién</th>
                <th>Ejemplo peruano</th>
              </tr>
            </thead>
            <tbody>
              {tiposComercio.map((fila) => (
                <tr key={fila.tipo}>
                  <td>
                    <strong>{fila.tipo}</strong>
                    <br />
                    <small>{fila.nombre}</small>
                  </td>
                  <td>{fila.quien}</td>
                  <td>{fila.ejemplo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Tarjeta titulo="¿De qué tipo es Utilería?">
        <p>
          Principalmente <strong>B2C</strong>: la tienda vende cuadernos, lapiceros, mochilas y útiles de oficina
          directamente a padres de familia, estudiantes y trabajadores.
        </p>
        <p>
          También tiene una parte <strong>B2B</strong>, porque atiende pedidos grandes de colegios y oficinas que
          piden factura: el sistema ya tiene proveedores, comprobantes de pago (boleta o factura) y pedidos con
          varios productos.
        </p>
      </Tarjeta>

      <Tarjeta titulo="Canales que usan la misma API de Django">
        <p>
          Rutas compartidas: {rutasCompartidas.map((ruta) => <code key={ruta}>{ruta} </code>)}
        </p>
        {totalProductos !== null && (
          <p className="api-message" role="status">
            La API respondió con {totalProductos} productos: la web, la app móvil y las redes sociales mostrarían
            exactamente estos mismos datos.
          </p>
        )}
        {errorApi && (
          <p className="api-message api-message-error" role="alert">
            No se pudo conectar con la API. Ejecute python manage.py runserver en la carpeta src.
          </p>
        )}
      </Tarjeta>

      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Canal</th>
                <th>Cómo usa la API</th>
              </tr>
            </thead>
            <tbody>
              {canales.map((fila) => (
                <tr key={fila.canal}>
                  <td><strong>{fila.canal}</strong></td>
                  <td>{fila.uso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Tarjeta titulo="¿Por qué m-commerce y social commerce son canales y no tipos?">
        <p>
          El <strong>tipo</strong> de comercio responde a <em>quién le vende a quién</em>: empresa a persona,
          empresa a empresa o persona a persona. El <strong>canal</strong> responde a <em>por dónde</em> se hace
          la compra.
        </p>
        <p>
          El m-commerce es comprar desde el celular y el social commerce es comprar desde una red social. En los
          dos casos Utilería sigue vendiéndole un cuaderno a un padre de familia, así que sigue siendo B2C. Solo
          cambia el medio por el que llega el cliente: el negocio, los productos y las reglas son los mismos.
        </p>
      </Tarjeta>
    </>
  )
}

export default TipoComercioPage
