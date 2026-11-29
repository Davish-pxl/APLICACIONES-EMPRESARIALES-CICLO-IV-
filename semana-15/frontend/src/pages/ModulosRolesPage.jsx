import { useEffect, useState } from 'react'
import api from '../api'
import Tarjeta from '../components/Tarjeta'

const carriles = [
  {
    titulo: 'Compra del cliente',
    flujo: true,
    modulos: [
      { nombre: 'Catálogo', descripcion: 'Productos y categorías de útiles', semana: 'S14', recurso: 'productos' },
      { nombre: 'Carrito', descripcion: 'Productos elegidos antes de comprar (estado en React)', semana: 'S15' },
      { nombre: 'Pedidos', descripcion: 'Pedido, detalle y estados', semana: 'S15', recurso: 'pedidos' },
      { nombre: 'Pagos', descripcion: 'Pasarela y comprobante (boleta o factura)', semana: 'S16' },
      { nombre: 'Notificaciones', descripcion: 'Correo de confirmación del pedido', semana: 'S16' },
    ],
  },
  {
    titulo: 'Soporte del negocio',
    modulos: [
      { nombre: 'Inventario', descripcion: 'Stock y ubicación en almacén; descuento con F()', semana: 'S14', recurso: 'productos' },
      { nombre: 'Usuarios y roles', descripcion: 'Inicio de sesión: visitante, cliente, administrador', semana: 'S15' },
    ],
  },
  {
    titulo: 'Gestión y protección',
    modulos: [
      { nombre: 'Panel administrativo', descripcion: 'Pantallas propias en React (no el Django Admin)', semana: 'S16' },
      { nombre: 'Seguridad', descripcion: 'Token, permisos por rol y HTTPS', semana: 'S16' },
    ],
  },
]

const semanas = [
  { semana: 'S14', tema: 'Modelos completos y API' },
  { semana: 'S15', tema: 'Carrito, pedidos y usuarios' },
  { semana: 'S16', tema: 'Pagos, panel y seguridad' },
]

const roles = [
  {
    rol: 'Visitante',
    puede: 'Ver el catálogo, buscar productos y ver su detalle. No puede comprar.',
    pantallas: [
      { texto: 'Catálogo general', ruta: '#/catalogo-general' },
      { texto: 'Detalle de producto (S14)' },
    ],
  },
  {
    rol: 'Cliente',
    puede: 'Lo del visitante, más agregar al carrito, confirmar el pedido, pagar y ver el estado de sus pedidos.',
    pantallas: [
      { texto: 'Catálogo general', ruta: '#/catalogo-general' },
      { texto: 'Carrito (S15)' },
      { texto: 'Mis pedidos (S15)' },
    ],
  },
  {
    rol: 'Administrador',
    puede: 'Crear y editar productos y categorías, controlar el stock, cambiar el estado de los pedidos y ver reportes.',
    pantallas: [
      { texto: 'Productos', ruta: '#/productos' },
      { texto: 'Categorías', ruta: '#/categorias-api' },
      { texto: 'Pedidos', ruta: '#/pedidos' },
      { texto: 'Presupuesto e IGV', ruta: '#/presupuesto' },
    ],
  },
]

const todosLosModulos = carriles.flatMap((carril) => carril.modulos)

function ModulosRolesPage({ active }) {
  const [registros, setRegistros] = useState(null)

  useEffect(() => {
    if (!active || registros !== null) return

    const recursos = ['productos', 'pedidos']
    Promise.allSettled(recursos.map((recurso) => api.get(`/${recurso}/`))).then((resultados) => {
      const conteo = {}
      resultados.forEach((resultado, indice) => {
        conteo[recursos[indice]] = resultado.status === 'fulfilled' ? resultado.value.data.length : null
      })
      setRegistros(conteo)
    })
  }, [active, registros])

  function estadoApi(recurso) {
    if (!recurso) return <span className="modulo-estado modulo-estado-pendiente">Por construir</span>
    if (registros === null) return <span className="modulo-estado">Consultando API...</span>
    if (registros[recurso] === null) return <span className="modulo-estado modulo-estado-error">API sin respuesta</span>
    return (
      <span className="modulo-estado modulo-estado-activo">
        API activa: {registros[recurso]} {recurso}
      </span>
    )
  }

  return (
    <>
      <h1 className="view-title">Módulos y roles</h1>

      <Tarjeta titulo="Mapa de módulos de Utilería">
        <p>
          Cada módulo indica la semana en la que se implementa. Los que ya tienen API en Django muestran cuántos
          registros devuelve en este momento.
        </p>
        <div className="modulos-leyenda">
          {semanas.map(({ semana, tema }) => (
            <span key={semana} className={`modulo-semana modulo-semana-${semana.toLowerCase()}`}>
              {semana} · {tema} ({todosLosModulos.filter((modulo) => modulo.semana === semana).length})
            </span>
          ))}
        </div>
      </Tarjeta>

      {carriles.map((carril) => (
        <section key={carril.titulo} className="modulos-carril">
          <h3 className="modulos-carril-titulo">{carril.titulo}</h3>
          <div className="modulos-fila">
            {carril.modulos.map((modulo, indice) => (
              <div key={modulo.nombre} className="modulos-paso">
                {carril.flujo && indice > 0 && <span className="modulos-flecha" aria-hidden="true">→</span>}
                <article className="modulo-card">
                  <div className="modulo-card-cabecera">
                    <strong>{modulo.nombre}</strong>
                    <span className={`modulo-semana modulo-semana-${modulo.semana.toLowerCase()}`}>{modulo.semana}</span>
                  </div>
                  <p>{modulo.descripcion}</p>
                  {estadoApi(modulo.recurso)}
                </article>
              </div>
            ))}
          </div>
        </section>
      ))}

      <h2 className="subtitulo-seccion">Tabla de roles</h2>
      <div className="table-card">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rol</th>
                <th>Qué puede hacer</th>
                <th>Qué pantalla usa</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((fila) => (
                <tr key={fila.rol}>
                  <td><strong>{fila.rol}</strong></td>
                  <td>{fila.puede}</td>
                  <td>
                    <ul className="modulos-pantallas">
                      {fila.pantallas.map((pantalla) => (
                        <li key={pantalla.texto}>
                          {pantalla.ruta ? <a href={pantalla.ruta}>{pantalla.texto}</a> : pantalla.texto}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default ModulosRolesPage
