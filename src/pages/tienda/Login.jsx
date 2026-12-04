import { Link, useNavigate } from 'react-router-dom'
import LoginForm from '../../components/LoginForm'
import MensajeError from '../../components/MensajeError'
import { useAuth } from '../../context/AuthContext'

function Login() {
  const { iniciarSesion, avisoSesion } = useAuth()
  const navigate = useNavigate()

  async function ingresar(email, password) {
    const sesion = await iniciarSesion(email, password)
    // el personal va al panel y el cliente a la tienda
    if (sesion.rol === 'ADMIN' || sesion.rol === 'VENDEDOR') {
      navigate('/admin')
    } else {
      navigate('/')
    }
  }

  return (
    <section className="container py-5">
      <div className="tarjeta p-4 p-md-5 mx-auto" style={{ maxWidth: 460 }}>
        <h2 className="mb-1">Iniciar sesión</h2>
        <p className="text-suave mb-4">Ingresa para ver tus reservas.</p>
        <MensajeError mensaje={avisoSesion} />
        <LoginForm onIngresar={ingresar} />
        <p className="small text-center mt-3 mb-0">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </div>

      <div className="small text-suave text-center mt-3">
        Cuentas de prueba: admin@fjf.cl / admin123 — vendedor@fjf.cl / vendedor123 — cliente@fjf.cl / cliente123
      </div>
    </section>
  )
}

export default Login
