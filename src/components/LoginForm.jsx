import { useState } from 'react'
import { estaVacio, validarCorreo, validarDominio, validarPassword } from '../utils/validaciones'
import MensajeError from './MensajeError'

// onIngresar recibe (email, password) y lanza un error si los datos son incorrectos
function LoginForm({ onIngresar }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function enviar(e) {
    e.preventDefault()

    if (estaVacio(email) || estaVacio(password)) {
      setError('Debes completar el correo y la contraseña.')
      return
    }
    if (!validarCorreo(email.trim())) {
      setError('El formato del correo no es válido.')
      return
    }

    if (!validarDominio(email)) {
      setError('El correo debe ser @duoc.cl, @profesor.duoc.cl, @gmail.com o @fjf.cl.')
      return
    }
    // las cuentas @fjf.cl las crea el backend y pueden tener más de 10 caracteres
    const esCuentaFjf = email.trim().toLowerCase().endsWith('@fjf.cl')
    if (!esCuentaFjf && !validarPassword(password)) {
      setError('La contraseña debe tener entre 4 y 10 caracteres.')
      return
    }

    setError('')
    setCargando(true)
    try {
      await onIngresar(email.trim(), password)
    } catch (err) {
      setError(err.message)
      setCargando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate>
      <MensajeError mensaje={error} />

      <div className="mb-3">
        <label htmlFor="email" className="form-label">Correo electrónico</label>
        <input
          id="email"
          type="email"
          className="form-control"
          autoComplete="email"
          aria-describedby="ayudaEmail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div id="ayudaEmail" className="form-text">Usa tu correo @duoc.cl, @profesor.duoc.cl, @gmail.com o @fjf.cl.</div>
      </div>

      <div className="mb-3">
        <label htmlFor="password" className="form-label">Contraseña</label>
        <input
          id="password"
          type="password"
          className="form-control"
          value={password}
          autoComplete="current-password"
          aria-describedby="ayudaPassword"
          onChange={(e) => setPassword(e.target.value)}
        />
        <div id="ayudaPassword" className="form-text">Entre 4 y 10 caracteres.</div>
      </div>

      <div className="d-grid">
        <button type="submit" className="btn btn-fjf" disabled={cargando}>
          {cargando ? 'Cargando...' : 'Ingresar'}
        </button>
      </div>
    </form>
  )
}

export default LoginForm
