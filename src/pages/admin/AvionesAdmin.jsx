import { useEffect, useState } from 'react'
import MensajeError from '../../components/MensajeError'
import { cambiarEstadoAvion, crearAvion, eliminarAvion, obtenerAviones } from '../../services/api'
import { estaVacio } from '../../utils/validaciones'

const avionVacio = { modeloAvion: '', horasVuelo: '0', capacidadPasajeros: '' }

function AvionesAdmin() {
  const [aviones, setAviones] = useState([])
  const [avion, setAvion] = useState(avionVacio)
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  async function cargarAviones() {
    try {
      const datos = await obtenerAviones()
      setAviones(datos)
    } catch (err) {
      setError(err.message)
    }
    setCargando(false)
  }

  useEffect(() => {
    cargarAviones()
  }, [])

  function cambiarCampo(e) {
    setAvion({ ...avion, [e.target.name]: e.target.value })
  }

  function validar() {
    const nuevos = {}
    if (estaVacio(avion.modeloAvion)) {
      nuevos.modeloAvion = 'El modelo es obligatorio.'
    } else if (avion.modeloAvion.length > 100) {
      nuevos.modeloAvion = 'El modelo puede tener máximo 100 caracteres.'
    }
    // regla del backend: un avión nuevo parte con 0 horas
    if (avion.horasVuelo === '' || Number(avion.horasVuelo) !== 0) {
      nuevos.horasVuelo = 'Un avión nuevo debe tener 0 horas de vuelo.'
    }
    const capacidad = Number(avion.capacidadPasajeros)
    if (!Number.isInteger(capacidad) || capacidad < 1) {
      nuevos.capacidadPasajeros = 'La capacidad debe ser un número entero de al menos 1.'
    }
    return nuevos
  }

  async function crear(e) {
    e.preventDefault()
    setError('')
    setMensaje('')
    const nuevos = validar()
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) {
      return
    }

    setGuardando(true)
    try {
      await crearAvion({
        modeloAvion: avion.modeloAvion.trim(),
        horasVuelo: Number(avion.horasVuelo),
        capacidadPasajeros: Number(avion.capacidadPasajeros),
      })
      setAvion(avionVacio)
      setMensaje('Avión creado.')
      await cargarAviones()
    } catch (err) {
      setError(err.message)
    }
    setGuardando(false)
  }

  async function cambiarEstado(item) {
    setError('')
    setMensaje('')
    try {
      await cambiarEstadoAvion(item.idAvion)
      setMensaje('Estado del avión ' + item.modeloAvion + ' actualizado.')
      await cargarAviones()
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(item) {
    const confirmar = window.confirm('¿Eliminar el avión ' + item.modeloAvion + '?')
    if (!confirmar) {
      return
    }
    setError('')
    setMensaje('')
    try {
      await eliminarAvion(item.idAvion)
      setMensaje('Avión ' + item.modeloAvion + ' eliminado.')
      await cargarAviones()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h2 className="mb-4">Aviones</h2>

      <MensajeError mensaje={error} />
      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}

      <form className="tarjeta p-4 mb-4" onSubmit={crear} noValidate>
        <h5 className="mb-3">Nuevo avión</h5>
        <div className="row g-3">
          <div className="col-md-4">
            <label htmlFor="modeloAvion" className="form-label">Modelo</label>
            <input id="modeloAvion" name="modeloAvion" className="form-control" value={avion.modeloAvion} onChange={cambiarCampo} />
            {errores.modeloAvion && <div className="text-danger small">{errores.modeloAvion}</div>}
          </div>
          <div className="col-md-4">
            <label htmlFor="horasVuelo" className="form-label">Horas de vuelo</label>
            <input id="horasVuelo" name="horasVuelo" type="number" className="form-control" value={avion.horasVuelo} onChange={cambiarCampo} />
            {errores.horasVuelo && <div className="text-danger small">{errores.horasVuelo}</div>}
          </div>
          <div className="col-md-4">
            <label htmlFor="capacidadPasajeros" className="form-label">Capacidad de pasajeros</label>
            <input id="capacidadPasajeros" name="capacidadPasajeros" type="number" className="form-control" value={avion.capacidadPasajeros} onChange={cambiarCampo} />
            {errores.capacidadPasajeros && <div className="text-danger small">{errores.capacidadPasajeros}</div>}
          </div>
        </div>
        <button type="submit" className="btn btn-fjf mt-3" disabled={guardando}>
          <i className="bi bi-plus-lg me-1"></i>{guardando ? 'Cargando...' : 'Crear avión'}
        </button>
      </form>

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div className="tarjeta p-3 table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Modelo</th>
                <th>Horas de vuelo</th>
                <th>Capacidad</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {aviones.map((item) => (
                <tr key={item.idAvion}>
                  <td className="fw-semibold">{item.idAvion}</td>
                  <td>{item.modeloAvion}</td>
                  <td>{item.horasVuelo}</td>
                  <td>{item.capacidadPasajeros}</td>
                  <td>
                    <span className={item.estadoAvion ? 'badge bg-success' : 'badge bg-secondary'}>
                      {item.estadoAvion ? 'Disponible' : 'En vuelo'}
                    </span>
                  </td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-outline-primary btn-sm me-1" onClick={() => cambiarEstado(item)}>Cambiar estado</button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => eliminar(item)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {aviones.length === 0 && !error && (
            <p className="text-center text-suave my-3">No hay aviones registrados.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default AvionesAdmin
