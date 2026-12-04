import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import RutaProtegida from '../components/RutaProtegida'
import { AuthProvider } from '../context/AuthContext'
import { crearToken, simularSesion } from './utilidadesTest'

function renderizarEn(ruta) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/" element={<p>Inicio</p>} />
          <Route path="/login" element={<p>Página de login</p>} />
          <Route path="/admin" element={<RutaProtegida rolesPermitidos={['ADMIN', 'VENDEDOR']}><p>Panel admin</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('RutaProtegida', () => {
  it('sin sesión redirige al login', () => {
    renderizarEn('/admin')
    expect(screen.getByText('Página de login')).toBeInTheDocument()
  })

  it('con el token vencido redirige al login', () => {
    // Preparar
    simularSesion({ nombre: 'Admin', email: 'admin@fjf.cl', rol: 'ADMIN' })
    localStorage.setItem('token', crearToken(-60))
    // Actuar
    renderizarEn('/admin')
    // Comprobar
    expect(screen.getByText('Página de login')).toBeInTheDocument()
  })

  it('un CLIENTE no puede entrar al panel admin', () => {
    // Preparar
    simularSesion({ nombre: 'Cliente', email: 'cliente@fjf.cl', rol: 'CLIENTE' })
    // Actuar
    renderizarEn('/admin')
    // Comprobar
    expect(screen.getByText('Inicio')).toBeInTheDocument()
  })

  it('un VENDEDOR sí puede entrar', () => {
    // Preparar
    simularSesion({ nombre: 'Vendedor', email: 'vendedor@fjf.cl', rol: 'VENDEDOR' })
    // Actuar
    renderizarEn('/admin')
    // Comprobar
    expect(screen.getByText('Panel admin')).toBeInTheDocument()
  })

  it('un ADMIN sí puede entrar', () => {
    // Preparar
    simularSesion({ nombre: 'Admin', email: 'admin@fjf.cl', rol: 'ADMIN' })
    // Actuar
    renderizarEn('/admin')
    // Comprobar
    expect(screen.getByText('Panel admin')).toBeInTheDocument()
  })
})
