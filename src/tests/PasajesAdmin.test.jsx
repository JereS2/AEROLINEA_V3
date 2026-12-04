import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DetallePasaje from '../pages/admin/DetallePasaje'
import PasajesAdmin from '../pages/admin/PasajesAdmin'
import { crearRespuesta, renderizarPagina, simularSesion } from './utilidadesTest'

const admin = { nombre: 'Admin', email: 'admin@fjf.cl', rol: 'ADMIN' }
const vendedor = { nombre: 'Vendedor', email: 'vendedor@fjf.cl', rol: 'VENDEDOR' }
const pasaje = {
  idPasaje: 7, origenPasaje: 'Lima', destinoPasaje: 'Madrid', precioPasaje: 1500, clase: 'Economica',
  fechaPasaje: '2030-01-15', cantidadPasajes: 20, estadoPasaje: false,
}

// busca entre las llamadas a fetch una con ese método
function llamadaCon(metodo) {
  return global.fetch.mock.calls.find((llamada) => llamada[1].method === metodo)
}

describe('PasajesAdmin', () => {
  it('muestra Cargando y después la lista del backend', async () => {
    // Preparar
    simularSesion(admin)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [pasaje]))

    // Actuar
    renderizarPagina(<PasajesAdmin />)

    // Comprobar
    expect(screen.getByText('Cargando...')).toBeInTheDocument()
    expect(await screen.findByText('Lima → Madrid')).toBeInTheDocument()
  })

  it('muestra un error si falla el backend', async () => {
    // Preparar
    simularSesion(admin)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(500, { mensaje: 'Error interno' }))

    // Actuar
    renderizarPagina(<PasajesAdmin />)

    // Comprobar
    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno')
  })

  it('al confirmar llama a eliminar', async () => {
    // Preparar
    simularSesion(admin)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [pasaje]))
    renderizarPagina(<PasajesAdmin />)

    // Actuar
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))

    // Comprobar
    expect(await screen.findByText('Pasaje 7 eliminado.')).toBeInTheDocument()
    expect(llamadaCon('DELETE')[0]).toBe('http://localhost:8086/api/pasajes/7')
  })

  it('si no confirma no llama a eliminar', async () => {
    // Preparar
    simularSesion(admin)
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [pasaje]))
    renderizarPagina(<PasajesAdmin />)

    // Actuar
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))

    // Comprobar
    expect(llamadaCon('DELETE')).toBeUndefined()
  })

  it('al confirmar cambia el estado', async () => {
    // Preparar
    simularSesion(admin)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [pasaje]))
    renderizarPagina(<PasajesAdmin />)

    // Actuar
    await userEvent.click(await screen.findByRole('button', { name: 'Cambiar estado' }))

    // Comprobar
    expect(await screen.findByText('Estado del pasaje 7 actualizado.')).toBeInTheDocument()
    expect(llamadaCon('PATCH')[0]).toBe('http://localhost:8086/api/pasajes/7/toggle')
  })

  it('el VENDEDOR solo puede ver', async () => {
    // Preparar
    simularSesion(vendedor)
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [pasaje]))

    // Actuar
    renderizarPagina(<PasajesAdmin />)

    // Comprobar
    expect(await screen.findByText('Ver')).toBeInTheDocument()
    expect(screen.queryByText('Nuevo pasaje')).not.toBeInTheDocument()
    expect(screen.queryByText('Eliminar')).not.toBeInTheDocument()
    expect(screen.queryByText('Cambiar estado')).not.toBeInTheDocument()
  })
})

describe('DetallePasaje', () => {
  it('muestra los datos del pasaje', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, pasaje))

    // Actuar
    renderizarPagina(<DetallePasaje />, { ruta: '/admin/pasajes/7', patron: '/admin/pasajes/:id' })

    // Comprobar
    expect(await screen.findByText('Madrid')).toBeInTheDocument()
    expect(screen.getByText('15/01/2030')).toBeInTheDocument()
  })

  it('muestra un error si el pasaje no existe', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(404, { mensaje: 'Pasaje no encontrado' }))

    // Actuar
    renderizarPagina(<DetallePasaje />, { ruta: '/admin/pasajes/99', patron: '/admin/pasajes/:id' })

    // Comprobar
    expect(await screen.findByRole('alert')).toHaveTextContent('Pasaje no encontrado')
  })
})
