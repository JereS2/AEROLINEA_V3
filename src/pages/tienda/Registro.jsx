import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MensajeError from '../../components/MensajeError'
import { useAuth } from '../../context/AuthContext'
import { estaVacio, validarCorreo, validarDominio, validarPassword } from '../../utils/validaciones'

function Registro() {
  const { registrar } = useAuth()
  const navigate = useNavigate()

  const [datos, setDatos] = useState({ nombre: '', apellido: '', email: '', password: '', confirmar: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function cambiarCampo(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value })
  }

  async function enviar(e) {
    e.preventDefault()

    if (estaVacio(datos.nombre) || estaVacio(datos.apellido)) {
      setError('Ingresa tu nombre y apellido.')
      return
    }
    if (!validarCorreo(datos.email.trim())) {
      setError('Ingresa un correo válido.')
      return
    }
    if (!validarDominio(datos.email)) {
      setError('El correo debe ser @duoc.cl, @profesor.duoc.cl, @gmail.com o @fjf.cl.')
      return
    }
    if (!validarPassword(datos.password)) {
      setError('La contraseña debe tener entre 4 y 10 caracteres.')
      return
    }
    if (datos.password !== datos.confirmar) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setError('')
    setCargando(true)
    try {
      // el backend guarda un solo campo nombre
      const nombreCompleto = datos.nombre.trim() + ' ' + datos.apellido.trim()
      await registrar(nombreCompleto, datos.email.trim(), datos.password)
      navigate('/')
    } catch (err) {
      setError(err.message)
      setCargando(false)
    }
  }

  return (
    <section className="container py-5">
      <form className="tarjeta p-4 p-md-5 mx-auto" style={{ maxWidth: 520 }} onSubmit={enviar} noValidate>
        <h2 className="mb-1">Crear cuenta</h2>
        <p className="text-suave mb-4">Regístrate para reservar más rápido.</p>

        <MensajeError mensaje={error} />

        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="nombre" className="form-label">Nombre</label>
            <input
              id="nombre"
              name="nombre"
              className="form-control"
              autoComplete="name"
              aria-describedby="ayuda-nombre"
              value={datos.nombre}
              onChange={cambiarCampo}
            />
            <div id="ayuda-nombre" className="form-text">Ejemplo: Ana.</div>
          </div>
          <div className="col-md-6">
            <label htmlFor="apellido" className="form-label">Apellido</label>
            <input
              id="apellido"
              name="apellido"
              className="form-control"
              autoComplete="family-name"
              aria-describedby="ayuda-apellido"
              value={datos.apellido}
              onChange={cambiarCampo}
            />
            <div id="ayuda-apellido" className="form-text">Ejemplo: Rojas.</div>
          </div>
          <div className="col-12">
            <label htmlFor="email" className="form-label">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              autoComplete="email"
              aria-describedby="ayuda-email"
              value={datos.email}
              onChange={cambiarCampo}
            />
            <div id="ayuda-email" className="form-text">Usa un correo @duoc.cl, @profesor.duoc.cl, @gmail.com o @fjf.cl.</div>
          </div>
          <div className="col-md-6">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              className="form-control"
              autoComplete="new-password"
              aria-describedby="ayuda-password"
              value={datos.password}
              onChange={cambiarCampo}
            />
            <div id="ayuda-password" className="form-text">Entre 4 y 10 caracteres.</div>
          </div>
          <div className="col-md-6">
            <label htmlFor="confirmar" className="form-label">Confirmar contraseña</label>
            <input
              id="confirmar"
              name="confirmar"
              type="password"
              className="form-control"
              autoComplete="new-password"
              aria-describedby="ayuda-confirmar"
              value={datos.confirmar}
              onChange={cambiarCampo}
            />
            <div id="ayuda-confirmar" className="form-text">Repite la contraseña.</div>
          </div>
        </div>

        <button type="submit" className="btn btn-fjf w-100 mt-4" disabled={cargando}>
          {cargando ? 'Cargando...' : 'Crear cuenta'}
        </button>
        <p className="small text-center mt-3 mb-0">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </section>
  )
}

export default Registro
