// Funciones de ayuda para renderizar páginas que usan sesión, reserva y rutas
import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ReservaProvider } from '../context/ReservaContext'

// Crea un JWT falso que vence en los segundos indicados (negativo = ya vencido)
export function crearToken(segundos) {
  const exp = Math.floor(Date.now() / 1000) + segundos
  return 'cabecera.' + btoa(JSON.stringify({ exp: exp })) + '.firma'
}

// Simula que un usuario ya inició sesión
export function simularSesion(usuario) {
  localStorage.setItem('token', crearToken(3600))
  localStorage.setItem('rol', usuario.rol)
  localStorage.setItem('nombre', usuario.nombre)
  localStorage.setItem('email', usuario.email)
}

// Crea una respuesta falsa del backend para usar con vi.spyOn(global, 'fetch')
export function crearRespuesta(status, datos) {
  return {
    ok: status >= 200 && status < 300,
    status: status,
    text: async () => JSON.stringify(datos),
  }
}

// Simula una reserva en curso (como el carrito de una tienda)
export function simularReserva(vueloId, asientos, maletasBodega = 0) {
  localStorage.setItem('reservaActual', JSON.stringify({ vueloId, asientos, maletasBodega }))
}

// Renderiza una página en una ruta y agrega rutas de destino para comprobar redirecciones
export function renderizarPagina(elemento, { ruta = '/', patron = '/', otrasRutas = [] } = {}) {
  return render(
    <AuthProvider>
      <ReservaProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route path={patron} element={elemento} />
            {otrasRutas.map((r) => (
              <Route key={r} path={r} element={<p>Página {r}</p>} />
            ))}
          </Routes>
        </MemoryRouter>
      </ReservaProvider>
    </AuthProvider>,
  )
}
