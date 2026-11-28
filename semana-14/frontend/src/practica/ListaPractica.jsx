// ListaPractica.jsx — Laboratorio 12: Ajax y servicios web
//
// Ejercicio 1: se verificó la API en el navegador (/api/categorias/, GET, 200).
// Ejercicio 2: se configuró CORS en Django (settings.py) para permitir localhost:5173.
// Los ejercicios 3 al 8 se aplican en este archivo.

//Pantalla con todo el CRUD de categorías:
import { useState, useEffect } from 'react'

// Ejercicio 3: se importa la instancia de Axios creada en src/api.js
// (baseURL y timeout centralizados en un solo archivo).
import api from '../api'
import Tarjeta from '../components/Tarjeta'

function ListaPractica({ active }) {
  // Ejercicio 4: estado donde se guarda la lista que llega de la API
  const [categorias, setCategorias] = useState([])

  // Ejercicio 5: estados de carga y de error
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  // Ejercicio 6: estados del formulario controlado y del error de validación (400)
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [errorForm, setErrorForm] = useState('')

  // Ejercicio 7: estados para modificar (id en edición y nombre editado)
  const [editandoId, setEditandoId] = useState(null)
  const [nombreEditado, setNombreEditado] = useState('')

  // Ejercicio 8: estado del texto de búsqueda
  const [buscar, setBuscar] = useState('')

  // Ejercicio 4: petición GET dentro de useEffect (la función del efecto no es async;
  // se declara una función async adentro y se llama).
  // Ejercicio 5: try, catch y finally para manejar el error y apagar "Cargando...".
  // Ejercicio 8: se envía ?search= con params y el arreglo [buscar] hace que
  // la lista se recargue cada vez que cambia el texto.
  useEffect(() => {
    if (!active) return

    const cargar = async () => {
      try {
        const respuesta = await api.get('/categorias/', {
          params: { search: buscar },
        })
        setCategorias(respuesta.data)
        setError(false)
      } catch (err) {
        console.error('Error al cargar:', err)
        setError(true)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [buscar, active])

  // Ejercicio 6: petición POST. Si sale bien (201) se agrega respuesta.data
  // al estado con un arreglo nuevo. Si el serializer rechaza el dato (400),
  // se muestra en pantalla el mensaje de err.response.data.
  const crear = async (e) => {
    e.preventDefault()
    setErrorForm('')
    try {
      const respuesta = await api.post('/categorias/', { nombre, descripcion })
      setCategorias([...categorias, respuesta.data])
      setNombre('')
      setDescripcion('')
    } catch (err) {
      console.error('Error al crear:', err)
      if (err.response) {
        setErrorForm(JSON.stringify(err.response.data))
      } else {
        setErrorForm('No se pudo conectar con el servidor')
      }
    }
  }

  // Ejercicio 7: petición DELETE. Al recibir 204 se quita el registro
  // del estado con filter().
  const eliminar = async (id) => {
    setErrorForm('')
    try {
      await api.delete(`/categorias/${id}/`)
      setCategorias(categorias.filter((c) => c.id !== id))
    } catch (err) {
      console.error('Error al eliminar:', err)
      setErrorForm('No se pudo eliminar la categoría')
    }
  }

  // Ejercicio 7: activa el modo edición de una fila
  const empezarEdicion = (categoria) => {
    setEditandoId(categoria.id)
    setNombreEditado(categoria.nombre)
  }

  // Ejercicio 7: petición PATCH (200). Se actualiza el estado con map(),
  // cambiando solo la categoría editada.
  const guardarEdicion = async (id) => {
    setErrorForm('')
    try {
      const respuesta = await api.patch(`/categorias/${id}/`, {
        nombre: nombreEditado,
      })
      setCategorias(categorias.map((c) => (c.id === id ? respuesta.data : c)))
      setEditandoId(null)
    } catch (err) {
      console.error('Error al modificar:', err)
      if (err.response) {
        setErrorForm(JSON.stringify(err.response.data))
      } else {
        setErrorForm('No se pudo conectar con el servidor')
      }
    }
  }

  return (
    <div className="api-view">
      <h1 className="view-title">Categorías de la API</h1>

      {/* Ejercicio 8: campo de búsqueda controlado */}
      <div className="api-toolbar">
        <label className="form-campo api-search">
          Buscar categoría
          <input
            type="search"
            placeholder="Buscar categoría..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
        </label>
      </div>

      <Tarjeta titulo="Crear categoría">
        <form className="form-grid api-create-form" onSubmit={crear}>
          <label className="form-campo">
            Nombre
            <input
              placeholder="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </label>
          <label className="form-campo">
            Descripción
            <input
              placeholder="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </label>
          <div className="api-form-action">
            <button type="submit" className="btn-guardar">Crear</button>
          </div>
        </form>
      </Tarjeta>

      {/* Ejercicio 6: mensaje de error recibido del serializer (400) */}
      {errorForm && <p className="api-message api-message-error" role="alert">{errorForm}</p>}

      {/* Ejercicio 5: los tres estados de la pantalla (cargando, error, vacía) */}
      {cargando && <p className="api-message" role="status">Cargando...</p>}
      {error && <p className="api-message api-message-error" role="alert">No se pudo cargar la lista</p>}
      {!cargando && !error && categorias.length === 0 && (
        <p className="alerta-vacio">No hay categorías que mostrar</p>
      )}

      {/* Ejercicio 4: lista con map() y key basada en el id */}
      {categorias.length > 0 && (
        <div className="table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Categoría</th>
                  <th scope="col">Descripción</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>
                      {editandoId === c.id ? (
                        <input
                          aria-label={`Nombre de categoría ${c.id}`}
                          value={nombreEditado}
                          onChange={(e) => setNombreEditado(e.target.value)}
                        />
                      ) : c.nombre}
                    </td>
                    <td>{c.descripcion || '—'}</td>
                    <td>
                      <div className="table-actions">
                        {editandoId === c.id ? (
                          <>
                            <button
                              type="button"
                              className="btn-guardar"
                              onClick={() => guardarEdicion(c.id)}
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              className="btn-secundario"
                              onClick={() => setEditandoId(null)}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn-secundario"
                              onClick={() => empezarEdicion(c)}
                            >
                              Modificar
                            </button>
                            <button
                              type="button"
                              className="btn-secundario btn-peligro"
                              onClick={() => eliminar(c.id)}
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default ListaPractica