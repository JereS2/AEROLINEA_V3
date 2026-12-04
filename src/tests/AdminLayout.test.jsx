import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AdminLayout from '../components/AdminLayout'
import { renderizarPagina, simularSesion } from './utilidadesTest'

const enlacesDeAdmin = ['Aviones', 'Destinos', 'Usuarios', 'Reportes', 'Perfil']

describe('AdminLayout', () => {
  it('el VENDEDOR no ve los enlaces exclusivos de admin', () => {
    // Preparar
    simularSesion({ nombre: 'Vendedor', email: 'vendedor@fjf.cl', rol: 'VENDEDOR' })

    // Actuar
    renderizarPagina(<AdminLayout />)

    // Comprobar
    for (const enlace of ['Dashboard', 'Reservas', 'Vuelos', 'Pasajes']) {
      expect(screen.getByRole('link', { name: enlace })).toBeInTheDocument()
    }
    for (const enlace of enlacesDeAdmin) {
      expect(screen.queryByRole('link', { name: enlace })).not.toBeInTheDocument()
    }
  })

  it('el ADMIN ve todos los enlaces', () => {
    // Preparar
    simularSesion({ nombre: 'Admin', email: 'admin@fjf.cl', rol: 'ADMIN' })

    // Actuar
    renderizarPagina(<AdminLayout />)

    // Comprobar
    for (const enlace of enlacesDeAdmin) {
      expect(screen.getByRole('link', { name: enlace })).toBeInTheDocument()
    }
  })
})
