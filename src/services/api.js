// Conexión con el backend Spring Boot (un puerto por microservicio).
// VITE_API_HOST permite usar un backend remoto, si no existe se usa localhost.
const HOST = import.meta.env.VITE_API_HOST || 'http://localhost'
const URL_AUTH = `${HOST}:8082/api/v0/auth`
const URL_PASAJES = `${HOST}:8086/api/pasajes`
const URL_AVIONES = `${HOST}:8084/api/aviones`

// ---------- FUNCIONES DE APOYO ----------

// borra los datos de la sesión guardados en el navegador
export function borrarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('rol')
  localStorage.removeItem('nombre')
  localStorage.removeItem('email')
}

// arma los headers y agrega el token si hay una sesión
function armarHeaders() {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem('token')
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

// hace el fetch y avisa con un mensaje claro si el backend está apagado
async function llamar(url, opciones) {
  try {
    return await fetch(url, opciones)
  } catch {
    throw new Error('No se pudo conectar con el servidor')
  }
}

// el backend puede responder JSON, texto simple o nada
async function leerRespuesta(respuesta) {
  const texto = await respuesta.text()
  try {
    return JSON.parse(texto)
  } catch {
    return texto
  }
}

// devuelve los datos, o lanza un error con el mensaje del backend
async function revisarRespuesta(respuesta) {
  const datos = await leerRespuesta(respuesta)
  if (!respuesta.ok) {
    // pasajes manda { mensaje }, aviones manda solo el texto
    let mensaje = 'Ocurrió un error en el servidor'
    if (datos && datos.mensaje) {
      mensaje = datos.mensaje
    } else if (typeof datos === 'string' && datos !== '') {
      mensaje = datos
    }
    throw new Error(mensaje)
  }
  return datos
}

// peticiones públicas (login y registro): aquí un 401 es "credenciales incorrectas"
async function pedirPublico(url, datos) {
  const respuesta = await llamar(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })
  return revisarRespuesta(respuesta)
}

// peticiones con token: un 401 o 403 cierra la sesión
async function pedirConToken(url, metodo, datos) {
  const opciones = { method: metodo, headers: armarHeaders() }
  if (datos) {
    opciones.body = JSON.stringify(datos)
  }
  const respuesta = await llamar(url, opciones)
  if (respuesta.status === 401 || respuesta.status === 403) {
    borrarSesion()
    // avisa a AuthContext para que la pantalla también cierre la sesión
    window.dispatchEvent(new Event('sesionExpirada'))
    throw new Error('Tu sesión expiró, vuelve a iniciar sesión')
  }
  return revisarRespuesta(respuesta)
}

// ---------- AUTENTICACIÓN ----------

export async function login(email, password) {
  return pedirPublico(`${URL_AUTH}/login`, { email, password })
}

export async function registrar(nombre, email, password) {
  return pedirPublico(`${URL_AUTH}/register`, { nombre, email, password })
}

// ---------- PASAJES ----------

export async function obtenerPasajes() {
  return pedirConToken(`${URL_PASAJES}/allpasajes`, 'GET')
}

export async function obtenerPasaje(id) {
  return pedirConToken(`${URL_PASAJES}/${id}`, 'GET')
}

export async function crearPasaje(pasaje) {
  return pedirConToken(`${URL_PASAJES}/createpasaje`, 'POST', pasaje)
}

export async function eliminarPasaje(id) {
  return pedirConToken(`${URL_PASAJES}/${id}`, 'DELETE')
}

export async function cambiarEstadoPasaje(id) {
  return pedirConToken(`${URL_PASAJES}/${id}/toggle`, 'PATCH')
}

// ---------- AVIONES ----------

export async function obtenerAviones() {
  return pedirConToken(`${URL_AVIONES}/listar`, 'GET')
}

export async function crearAvion(avion) {
  return pedirConToken(`${URL_AVIONES}/crearAvion`, 'POST', avion)
}

export async function cambiarEstadoAvion(id) {
  return pedirConToken(`${URL_AVIONES}/${id}/actualizarEstado`, 'POST')
}

export async function eliminarAvion(id) {
  return pedirConToken(`${URL_AVIONES}/${id}`, 'DELETE')
}
