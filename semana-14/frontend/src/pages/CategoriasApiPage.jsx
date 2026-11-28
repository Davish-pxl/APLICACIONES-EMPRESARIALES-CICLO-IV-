
import { useState, useEffect } from 'react'

import api from '../api'
import Tarjeta from '../components/Tarjeta'

function CategoriasApiPage({ active }) {
  const [categorias, setCategorias] = useState([])

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [errorForm, setErrorForm] = useState('')

  const [editandoId, setEditandoId] = useState(null)
  const [nombreEditado, setNombreEditado] = useState('')

  const [buscar, setBuscar] = useState('')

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

  const empezarEdicion = (categoria) => {
    setEditandoId(categoria.id)
    setNombreEditado(categoria.nombre)
  }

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

      {errorForm && <p className="api-message api-message-error" role="alert">{errorForm}</p>}

      {cargando && <p className="api-message" role="status">Cargando...</p>}
      {error && <p className="api-message api-message-error" role="alert">No se pudo cargar la lista</p>}
      {!cargando && !error && categorias.length === 0 && (
        <p className="alerta-vacio">No hay categorías que mostrar</p>
      )}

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

export default CategoriasApiPage