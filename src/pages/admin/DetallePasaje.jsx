import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MensajeError from '../../components/MensajeError'
import { obtenerPasaje } from '../../services/api'
import { formatearFecha, formatearPrecio } from '../../utils/reserva'

function DetallePasaje() {
  const { id } = useParams()
  const [pasaje, setPasaje] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function cargar() {
      try {
        const datos = await obtenerPasaje(id)
        setPasaje(datos)
      } catch (err) {
        setError(err.message)
      }
      setCargando(false)
    }
    cargar()
  }, [id])

  return (
    <section>
      <Link to="/admin/pasajes" className="small text-decoration-none">
        <i className="bi bi-arrow-left me-1"></i>Volver a pasajes
      </Link>
      <h2 className="mt-2 mb-4">Detalle del pasaje</h2>

      {cargando && <p>Cargando...</p>}
      <MensajeError mensaje={error} />

      {pasaje && (
        <article className="tarjeta p-4 table-responsive" style={{ maxWidth: 720 }}>
          <table className="table table-sm mb-0">
            <tbody>
              <tr><th>ID</th><td>{pasaje.idPasaje}</td></tr>
              <tr><th>Origen</th><td>{pasaje.origenPasaje}</td></tr>
              <tr><th>Destino</th><td>{pasaje.destinoPasaje}</td></tr>
              <tr><th>Fecha</th><td>{formatearFecha(pasaje.fechaPasaje)}</td></tr>
              <tr><th>Clase</th><td>{pasaje.clase}</td></tr>
              <tr><th>Precio</th><td>{formatearPrecio(pasaje.precioPasaje)}</td></tr>
              <tr><th>Cantidad</th><td>{pasaje.cantidadPasajes}</td></tr>
              <tr><th>Estado</th><td>{pasaje.estadoPasaje ? 'Vendido' : 'Disponible'}</td></tr>
            </tbody>
          </table>
        </article>
      )}
    </section>
  )
}

export default DetallePasaje
