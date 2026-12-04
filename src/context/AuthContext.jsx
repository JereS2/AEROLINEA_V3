import { createContext, useContext, useEffect, useState } from 'react'
import { borrarSesion, login, registrar as registrarEnBackend } from '../services/api'

const AuthContext = createContext()

// Revisa si el token JWT ya venció
export function tokenVencido(token) {
  try {
    // el JWT tiene 3 partes separadas por puntos, la del medio trae los datos
    const parteDelMedio = token.split('.')[1]
    // el JWT usa - y _ en lugar de + y /, se cambian para poder usar atob
    const base64 = parteDelMedio.replaceAll('-', '+').replaceAll('_', '/')
    const datos = JSON.parse(atob(base64))
    if (!datos.exp) {
      return true
    }
    // exp viene en segundos y Date.now() en milisegundos
    return datos.exp * 1000 < Date.now()
  } catch {
    // si no se puede leer, se toma como vencido
    return true
  }
}

// Al cargar la app se recupera la sesión desde localStorage
function leerSesionGuardada() {
  // se borra la sesión del formato antiguo (guardaba la contraseña)
  localStorage.removeItem('usuarioActual')

  const token = localStorage.getItem('token')
  if (!token) {
    return null
  }
  if (tokenVencido(token)) {
    borrarSesion()
    return null
  }
  return {
    nombre: localStorage.getItem('nombre') || '',
    email: localStorage.getItem('email') || '',
    rol: localStorage.getItem('rol'),
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesionGuardada)
  const [avisoSesion, setAvisoSesion] = useState('')

  // api.js avisa con este evento cuando el backend rechaza el token
  useEffect(() => {
    function alExpirar() {
      setUsuario(null)
      setAvisoSesion('Tu sesión expiró, vuelve a iniciar sesión')
    }
    window.addEventListener('sesionExpirada', alExpirar)
    return () => window.removeEventListener('sesionExpirada', alExpirar)
  }, [])

  function guardarSesion(datos) {
    localStorage.setItem('token', datos.token)
    localStorage.setItem('rol', datos.rol)
    localStorage.setItem('nombre', datos.nombre)
    localStorage.setItem('email', datos.email)
    setUsuario({ nombre: datos.nombre, email: datos.email, rol: datos.rol })
    setAvisoSesion('')
  }

  // si el backend responde con error, lo captura el formulario con try/catch
  async function iniciarSesion(email, password) {
    const datos = await login(email, password)
    guardarSesion(datos)
    return datos
  }

  async function registrar(nombre, email, password) {
    const datos = await registrarEnBackend(nombre, email, password)
    guardarSesion(datos)
    return datos
  }

  function cerrarSesion() {
    borrarSesion()
    setUsuario(null)
    setAvisoSesion('')
  }

  const esAdmin = usuario !== null && usuario.rol === 'ADMIN'
  const esVendedor = usuario !== null && usuario.rol === 'VENDEDOR'

  return (
    <AuthContext.Provider
      value={{ usuario, esAdmin, esVendedor, avisoSesion, iniciarSesion, registrar, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
