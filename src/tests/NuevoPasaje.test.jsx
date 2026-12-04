import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import NuevoPasaje from '../pages/admin/NuevoPasaje'
import { fechaEsFutura } from '../utils/validaciones'
import { crearRespuesta, renderizarPagina } from './utilidadesTest'

function renderizar() {
  renderizarPagina(<NuevoPasaje />, {
    ruta: '/admin/pasajes/nuevo', patron: '/admin/pasajes/nuevo', otrasRutas: ['/admin/pasajes'],
  })
}

async function llenar(fecha) {
  await userEvent.type(screen.getByLabelText('Origen'), 'Lima')
  await userEvent.type(screen.getByLabelText('Destino'), 'Madrid')
  await userEvent.type(screen.getByLabelText('Precio'), '1500')
  await userEvent.selectOptions(screen.getByLabelText('Clase'), 'Primera')
  fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: fecha } })
  await userEvent.type(screen.getByLabelText('Cantidad'), '20')
  await userEvent.click(screen.getByRole('button', { name: 'Guardar pasaje' }))
}

describe('NuevoPasaje', () => {
  it('muestra los errores de validación con campos vacíos', async () => {
    // Preparar
    renderizar()

    // Actuar
    await userEvent.click(screen.getByRole('button', { name: 'Guardar pasaje' }))

    // Comprobar
    expect(screen.getByText('El origen es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El destino es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El precio debe ser mayor que 0.')).toBeInTheDocument()
    expect(screen.getByText('Debes elegir una clase.')).toBeInTheDocument()
    expect(screen.getByText('La fecha es obligatoria.')).toBeInTheDocument()
    expect(screen.getByText(/La cantidad debe ser/)).toBeInTheDocument()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('no acepta una fecha pasada', async () => {
    // Preparar
    renderizar()

    // Actuar
    await llenar('2020-01-01')

    // Comprobar
    expect(screen.getByText('La fecha debe ser posterior a hoy.')).toBeInTheDocument()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('con datos válidos crea el pasaje y vuelve a la lista', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(201, {}))
    renderizar()

    // Actuar
    await llenar('2099-01-15')

    // Comprobar
    expect(await screen.findByText('Página /admin/pasajes')).toBeInTheDocument()
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({
      origenPasaje: 'Lima', destinoPasaje: 'Madrid', precioPasaje: 1500,
      clase: 'Primera Clase', fechaPasaje: '2099-01-15', cantidadPasajes: 20,
    })
  })

  it('muestra el error del backend', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(400, { mensaje: 'Datos inválidos' }))
    renderizar()

    // Actuar
    await llenar('2099-01-15')

    // Comprobar
    expect(await screen.findByRole('alert')).toHaveTextContent('Datos inválidos')
  })
})

describe('fechaEsFutura', () => {
  it('distingue fechas pasadas y futuras', () => {
    // Actuar y Comprobar
    expect(fechaEsFutura('2020-01-01')).toBe(false)
    expect(fechaEsFutura('2099-01-01')).toBe(true)
  })
})
