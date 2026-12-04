import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Si no hay sesión manda al login. Si el rol no está permitido manda al inicio.
// Ejemplo: rolesPermitidos={['ADMIN', 'VENDEDOR']}. Sin roles, basta con tener sesión.
function RutaProtegida({ children, rolesPermitidos }) {
  const { usuario } = useAuth()

  if (!usuario) {
    return <Navigate to="/login" />
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/" />
  }

  return children
}

export default RutaProtegida
