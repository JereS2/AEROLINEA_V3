import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MensajeError from '../../components/MensajeError'
import { crearPasaje } from '../../services/api'
import { estaVacio, fechaEsFutura } from '../../utils/validaciones'

function NuevoPasaje() {
  const navigate = useNavigate()
  const [pasaje, setPasaje] = useState({
    origenPasaje: '',
    destinoPasaje: '',
    precioPasaje: '',
    clase: '',
    fechaPasaje: '',
    cantidadPasajes: '',
  })
  const [errores, setErrores] = useState({}) // un mensaje por campo
  const [error, setError] = useState('') // error que manda el backend
  const [cargando, setCargando] = useState(false)

  function cambiarCampo(e) {
    setPasaje({ ...pasaje, [e.target.name]: e.target.value })
  }

  function validar() {
    const nuevos = {}
    if (estaVacio(pasaje.origenPasaje)) {
      nuevos.origenPasaje = 'El origen es obligatorio.'
    } else if (pasaje.origenPasaje.length > 100) {
      nuevos.origenPasaje = 'El origen puede tener máximo 100 caracteres.'
    }
    if (estaVacio(pasaje.destinoPasaje)) {
      nuevos.destinoPasaje = 'El destino es obligatorio.'
    } else if (pasaje.destinoPasaje.length > 100) {
      nuevos.destinoPasaje = 'El destino puede tener máximo 100 caracteres.'
    }
    if (!(Number(pasaje.precioPasaje) > 0)) {
      nuevos.precioPasaje = 'El precio debe ser mayor que 0.'
    }
    if (!pasaje.clase) {
      nuevos.clase = 'Debes elegir una clase.'
    }
    if (!pasaje.fechaPasaje) {
      nuevos.fechaPasaje = 'La fecha es obligatoria.'
    } else if (!fechaEsFutura(pasaje.fechaPasaje)) {
      nuevos.fechaPasaje = 'La fecha debe ser posterior a hoy.'
    }
    const cantidad = Number(pasaje.cantidadPasajes)
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      nuevos.cantidadPasajes = 'La cantidad debe ser un número entero de al menos 1.'
    }
    return nuevos
  }

  async function enviar(e) {
    e.preventDefault()
    setError('')
    const nuevos = validar()
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      return
    }

    setCargando(true)
    try {
      await crearPasaje({
        origenPasaje: pasaje.origenPasaje.trim(),
        destinoPasaje: pasaje.destinoPasaje.trim(),
        precioPasaje: Number(pasaje.precioPasaje),
        clase: pasaje.clase,
        fechaPasaje: pasaje.fechaPasaje,
        cantidadPasajes: Number(pasaje.cantidadPasajes),
      })
      navigate('/admin/pasajes')
    } catch (err) {
      setError(err.message)
      setCargando(false)
    }
  }

  return (
    <section>
      <Link to="/admin/pasajes" className="small text-decoration-none">
        <i className="bi bi-arrow-left me-1"></i>Volver a pasajes
      </Link>
      <h2 className="mt-2 mb-4">Nuevo pasaje</h2>

      <form className="tarjeta p-4" onSubmit={enviar} noValidate>
        <MensajeError mensaje={error} />

        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="origenPasaje" className="form-label">Origen</label>
            <input id="origenPasaje" name="origenPasaje" className="form-control" value={pasaje.origenPasaje} onChange={cambiarCampo} />
            {errores.origenPasaje && <div className="text-danger small">{errores.origenPasaje}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="destinoPasaje" className="form-label">Destino</label>
            <input id="destinoPasaje" name="destinoPasaje" className="form-control" value={pasaje.destinoPasaje} onChange={cambiarCampo} />
            {errores.destinoPasaje && <div className="text-danger small">{errores.destinoPasaje}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="precioPasaje" className="form-label">Precio</label>
            <input id="precioPasaje" name="precioPasaje" type="number" className="form-control" value={pasaje.precioPasaje} onChange={cambiarCampo} />
            {errores.precioPasaje && <div className="text-danger small">{errores.precioPasaje}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="clase" className="form-label">Clase</label>
            {/* el value es el nombre exacto que acepta el backend */}
            <select id="clase" name="clase" className="form-select" value={pasaje.clase} onChange={cambiarCampo}>
              <option value="">Seleccionar</option>
              <option value="Economica">Económica</option>
              <option value="Ejecutiva">Ejecutiva</option>
              <option value="Primera Clase">Primera</option>
            </select>
            {errores.clase && <div className="text-danger small">{errores.clase}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="fechaPasaje" className="form-label">Fecha</label>
            <input id="fechaPasaje" name="fechaPasaje" type="date" className="form-control" value={pasaje.fechaPasaje} onChange={cambiarCampo} />
            {errores.fechaPasaje && <div className="text-danger small">{errores.fechaPasaje}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="cantidadPasajes" className="form-label">Cantidad</label>
            <input id="cantidadPasajes" name="cantidadPasajes" type="number" className="form-control" value={pasaje.cantidadPasajes} onChange={cambiarCampo} />
            {errores.cantidadPasajes && <div className="text-danger small">{errores.cantidadPasajes}</div>}
          </div>
        </div>

        <button type="submit" className="btn btn-fjf mt-4" disabled={cargando}>
          <i className="bi bi-save me-2"></i>{cargando ? 'Cargando...' : 'Guardar pasaje'}
        </button>
      </form>
    </section>
  )
}

export default NuevoPasaje
