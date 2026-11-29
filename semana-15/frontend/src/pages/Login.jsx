import { useState } from 'react'
import api from '../api'

function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mensaje, setMensaje] = useState('')

  async function iniciarSesion(event) {
    event.preventDefault()
    setMensaje('')

    try {
      const respuesta = await api.post('/login/', { username, password })
      localStorage.setItem('authToken', respuesta.data.token)
      setMensaje('Inicio de sesión correcto.')
      window.location.hash = '/mis-pedidos'
    } catch {
      setMensaje('Usuario o contraseña incorrectos.')
    }
  }

  return (
    <section>
      <h1 className="view-title">Iniciar sesión</h1>
      <form onSubmit={iniciarSesion}>
        <div>
          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <button type="submit">Ingresar</button>
      </form>
      {mensaje && <p>{mensaje}</p>}
    </section>
  )
}

export default Login
