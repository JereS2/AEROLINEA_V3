import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import AvionesAdmin from '../pages/admin/AvionesAdmin'
import { crearRespuesta, renderizarPagina } from './utilidadesTest'

const avion = { idAvion: 3, modeloAvion: 'Airbus A320', horasVuelo: 100, estadoAvion: true, capacidadPasajeros: 180 }

// busca entre las llamadas a fetch una con ese método
function llamadaCon(metodo) {
  return global.fetch.mock.calls.find((llamada) => llamada[1].method === metodo)
}

async function renderizar() {
  vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, [avion]))
  renderizarPagina(<AvionesAdmin />)
  await screen.findByText('Airbus A320')
}

describe('AvionesAdmin', () => {
  it('muestra un error si falla el backend', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(500, { mensaje: 'Error interno' }))

    // Actuar
    renderizarPagina(<AvionesAdmin />)

    // Comprobar
    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno')
  })

  it('muestra los errores de validación y no llama al backend', async () => {
    // Preparar
    await renderizar()

    // Actuar
    await userEvent.type(screen.getByLabelText('Horas de vuelo'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Crear avión' }))

    // Comprobar
    expect(screen.getByText('El modelo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText(/debe tener 0 horas/)).toBeInTheDocument()
    expect(screen.getByText(/La capacidad debe ser/)).toBeInTheDocument()
    expect(llamadaCon('POST')).toBeUndefined()
  })

  it('con datos válidos crea el avión', async () => {
    // Preparar
    await renderizar()

    // Actuar
    await userEvent.type(screen.getByLabelText('Modelo'), 'Boeing 787')
    await userEvent.type(screen.getByLabelText('Capacidad de pasajeros'), '250')
    await userEvent.click(screen.getByRole('button', { name: 'Crear avión' }))

    // Comprobar
    expect(await screen.findByText('Avión creado.')).toBeInTheDocument()
    expect(JSON.parse(llamadaCon('POST')[1].body)).toEqual({
      modeloAvion: 'Boeing 787', horasVuelo: 0, capacidadPasajeros: 250,
    })
  })

  it('cambia el estado de un avión', async () => {
    // Preparar
    await renderizar()

    // Actuar
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar estado' }))

    // Comprobar
    expect(await screen.findByText(/Estado del avión Airbus A320 actualizado/)).toBeInTheDocument()
    expect(llamadaCon('POST')[0]).toBe('http://localhost:8084/api/aviones/3/actualizarEstado')
  })

  it('elimina un avión al confirmar', async () => {
    // Preparar
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await renderizar()

    // Actuar
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))

    // Comprobar
    expect(await screen.findByText('Avión Airbus A320 eliminado.')).toBeInTheDocument()
    expect(llamadaCon('DELETE')[0]).toBe('http://localhost:8084/api/aviones/3')
  })
})
