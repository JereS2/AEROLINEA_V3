import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MensajeError from '../../components/MensajeError'
import { useAuth } from '../../context/AuthContext'
import { cambiarEstadoPasaje, eliminarPasaje, obtenerPasajes } from '../../services/api'
import { formatearFecha, formatearPrecio } from '../../utils/reserva'

function PasajesAdmin() {
  const { esAdmin } = useAuth()
  const [pasajes, setPasajes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  async function cargarPasajes() {
    try {
      const datos = await obtenerPasajes()
      setPasajes(datos)
    } catch (err) {
      setError(err.message)
    }
    setCargando(false)
  }

  useEffect(() => {
    cargarPasajes()
  }, [])

  async function cambiarEstado(pasaje) {
    const confirmar = window.confirm('¿Marcar como vendido el pasaje ' + pasaje.idPasaje + '? No se puede deshacer.')
    if (!confirmar) {
      return
    }
    setError('')
    setMensaje('')
    try {
      await cambiarEstadoPasaje(pasaje.idPasaje)
      setMensaje('Estado del pasaje ' + pasaje.idPasaje + ' actualizado.')
      await cargarPasajes()
    } catch (err) {
      setError(err.message)
    }
  }

  async function eliminar(pasaje) {
    const confirmar = window.confirm('¿Eliminar el pasaje ' + pasaje.idPasaje + '?')
    if (!confirmar) {
      return
    }
    setError('')
    setMensaje('')
    try {
      await eliminarPasaje(pasaje.idPasaje)
      setMensaje('Pasaje ' + pasaje.idPasaje + ' eliminado.')
      await cargarPasajes()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="mb-0">Pasajes</h2>
        {esAdmin && (
          <Link to="/admin/pasajes/nuevo" className="btn btn-fjf btn-sm">
            <i className="bi bi-plus-lg me-1"></i>Nuevo pasaje
          </Link>
        )}
      </div>

      <MensajeError mensaje={error} />
      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <div className="tarjeta p-3 table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ruta</th>
                <th>Fecha</th>
                <th>Clase</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pasajes.map((pasaje) => (
                <tr key={pasaje.idPasaje}>
                  <td className="fw-semibold">{pasaje.idPasaje}</td>
                  <td>{pasaje.origenPasaje} → {pasaje.destinoPasaje}</td>
                  <td>{formatearFecha(pasaje.fechaPasaje)}</td>
                  <td>{pasaje.clase}</td>
                  <td>{formatearPrecio(pasaje.precioPasaje)}</td>
                  <td>{pasaje.cantidadPasajes}</td>
                  <td>
                    <span className={pasaje.estadoPasaje ? 'badge bg-secondary' : 'badge bg-success'}>
                      {pasaje.estadoPasaje ? 'Vendido' : 'Disponible'}
                    </span>
                  </td>
                  <td className="text-end text-nowrap">
                    <Link to={'/admin/pasajes/' + pasaje.idPasaje} className="btn btn-outline-secondary btn-sm me-1">Ver</Link>
                    {/* el backend no deja cambiar ni eliminar un pasaje vendido */}
                    {esAdmin && (
                      <>
                        <button
                          className="btn btn-outline-primary btn-sm me-1"
                          disabled={pasaje.estadoPasaje}
                          onClick={() => cambiarEstado(pasaje)}
                        >
                          Cambiar estado
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          disabled={pasaje.estadoPasaje}
                          onClick={() => eliminar(pasaje)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pasajes.length === 0 && !error && (
            <p className="text-center text-suave my-3">No hay pasajes registrados.</p>
          )}
        </div>
      )}
    </section>
  )
}

export default PasajesAdmin
