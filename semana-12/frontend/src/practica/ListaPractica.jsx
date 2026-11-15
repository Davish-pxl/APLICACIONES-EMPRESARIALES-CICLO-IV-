// ListaPractica.jsx — Laboratorio 12: Ajax y servicios web
//
// Ejercicio 1: se verificó la API en el navegador (/api/categorias/, GET, 200).
// Ejercicio 2: se configuró CORS en Django (settings.py) para permitir localhost:5173.
// Los ejercicios 3 al 8 se aplican en este archivo.

import { useState, useEffect } from 'react'

// Ejercicio 3: se importa la instancia de Axios creada en src/api.js
// (baseURL y timeout centralizados en un solo archivo).
import api from '../api'

function ListaPractica() {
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
  }, [buscar])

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
    <div>
      <h2>Categorías</h2>

      {/* Ejercicio 8: campo de búsqueda controlado */}
      <input
        placeholder="Buscar categoría..."
        value={buscar}
        onChange={(e) => setBuscar(e.target.value)}
      />

      {/* Ejercicio 6: formulario controlado para crear (POST) */}
      <form onSubmit={crear}>
        <input
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <input
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
        <button type="submit">Crear</button>
      </form>

      {/* Ejercicio 6: mensaje de error recibido del serializer (400) */}
      {errorForm && <p style={{ color: 'red' }}>{errorForm}</p>}

      {/* Ejercicio 5: los tres estados de la pantalla (cargando, error, vacía) */}
      {cargando && <p>Cargando...</p>}
      {error && <p>No se pudo cargar la lista</p>}
      {!cargando && !error && categorias.length === 0 && (
        <p>No hay categorías que mostrar</p>
      )}

      {/* Ejercicio 4: lista con map() y key basada en el id */}
      <ul>
        {categorias.map((c) => (
          <li key={c.id}>
            {/* Ejercicio 7: botones Modificar (PATCH) y Eliminar (DELETE) */}
            {editandoId === c.id ? (
              <>
                <input
                  value={nombreEditado}
                  onChange={(e) => setNombreEditado(e.target.value)}
                />{' '}
                <button onClick={() => guardarEdicion(c.id)}>Guardar</button>{' '}
                <button onClick={() => setEditandoId(null)}>Cancelar</button>
              </>
            ) : (
              <>
                {c.nombre}{' '}
                <button onClick={() => empezarEdicion(c)}>Modificar</button>{' '}
                <button onClick={() => eliminar(c.id)}>Eliminar</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ListaPractica