import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Registro from '../pages/tienda/Registro'
import { crearRespuesta, crearToken, renderizarPagina } from './utilidadesTest'

async function llenar(email, password, confirmar) {
  await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
  await userEvent.type(screen.getByLabelText('Apellido'), 'Rojas')
  await userEvent.type(screen.getByLabelText('Correo electrónico'), email)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Confirmar contraseña'), confirmar)
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

function renderizarRegistro() {
  renderizarPagina(<Registro />, { ruta: '/registro', patron: '/registro', otrasRutas: ['/'] })
}

describe('Registro', () => {
  it('muestra un error si las contraseñas no coinciden', async () => {
    renderizarRegistro()
    await llenar('ana@gmail.com', '1234', '9999')
    expect(screen.getByRole('alert')).toHaveTextContent('no coinciden')
  })

  it('no permite registrar un correo que ya existe', async () => {
    // Preparar: el backend responde 409
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(409, { mensaje: 'El correo ya está registrado' }))

    // Actuar
    renderizarRegistro()
    await llenar('pedro@gmail.com', '1234', '1234')

    // Comprobar
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo ya está registrado')
  })

  it('con datos válidos crea la cuenta, inicia sesión y vuelve al inicio', async () => {
    // Preparar: el backend crea la cuenta
    const datos = { token: crearToken(3600), rol: 'CLIENTE', nombre: 'Ana Rojas', email: 'ana@gmail.com' }
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(201, datos))

    // Actuar
    renderizarRegistro()
    await llenar('ana@gmail.com', '1234', '1234')

    // Comprobar
    expect(await screen.findByText('Página /')).toBeInTheDocument()
    expect(JSON.parse(global.fetch.mock.calls[0][1].body).nombre).toBe('Ana Rojas')
    expect(localStorage.getItem('email')).toBe('ana@gmail.com')
  })
})
