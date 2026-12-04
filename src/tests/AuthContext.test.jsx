import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AuthProvider, tokenVencido, useAuth } from '../context/AuthContext'
import { crearToken, simularSesion } from './utilidadesTest'

const vendedor = { nombre: 'Vendedor', email: 'vendedor@fjf.cl', rol: 'VENDEDOR' }

// componente pequeño que muestra lo que entrega el contexto
function MostrarSesion() {
  const { usuario, esAdmin, esVendedor, avisoSesion, cerrarSesion } = useAuth()
  return (
    <div>
      <p>{usuario ? usuario.nombre + ' ' + usuario.rol : 'Sin sesión'}</p>
      <p>admin: {String(esAdmin)}, vendedor: {String(esVendedor)}</p>
      <p>{avisoSesion}</p>
      <button onClick={cerrarSesion}>Salir</button>
    </div>
  )
}

function renderizar() {
  return render(<AuthProvider><MostrarSesion /></AuthProvider>)
}

describe('AuthContext', () => {
  it('recupera la sesión desde localStorage al recargar', () => {
    // Preparar
    simularSesion(vendedor)
    const { unmount } = renderizar()

    // Actuar: se desmonta y se vuelve a montar, como al recargar
    unmount()
    renderizar()

    // Comprobar
    expect(screen.getByText('Vendedor VENDEDOR')).toBeInTheDocument()
    expect(screen.getByText('admin: false, vendedor: true')).toBeInTheDocument()
  })

  it('si el token venció cierra la sesión', () => {
    // Preparar
    simularSesion(vendedor)
    localStorage.setItem('token', crearToken(-60))

    // Actuar
    renderizar()

    // Comprobar
    expect(screen.getByText('Sin sesión')).toBeInTheDocument()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('cerrarSesion borra todo', async () => {
    // Preparar
    simularSesion(vendedor)
    renderizar()

    // Actuar
    await userEvent.click(screen.getByText('Salir'))

    // Comprobar
    expect(screen.getByText('Sin sesión')).toBeInTheDocument()
    expect(localStorage.length).toBe(0)
  })

  it('si el backend rechaza el token se muestra el aviso', () => {
    // Preparar
    simularSesion(vendedor)
    renderizar()

    // Actuar
    act(() => {
      window.dispatchEvent(new Event('sesionExpirada'))
    })

    // Comprobar
    expect(screen.getByText('Sin sesión')).toBeInTheDocument()
    expect(screen.getByText(/Tu sesión expiró/)).toBeInTheDocument()
  })

  it('un token que no se puede leer cuenta como vencido', () => {
    // Actuar y Comprobar
    expect(tokenVencido('cualquier-cosa')).toBe(true)
    expect(tokenVencido(crearToken(60))).toBe(false)
  })
})
