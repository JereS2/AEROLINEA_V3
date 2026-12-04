import { describe, expect, it, vi } from 'vitest'
import { cambiarEstadoPasaje, crearPasaje, eliminarAvion, login, obtenerPasaje, obtenerPasajes } from '../services/api'
import { crearRespuesta } from './utilidadesTest'

describe('login', () => {
  it('con datos correctos devuelve el token y el rol', async () => {
    // Preparar
    const datos = { token: 'abc', rol: 'ADMIN', nombre: 'Admin', email: 'admin@fjf.cl' }
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, datos))

    // Actuar
    const resultado = await login('admin@fjf.cl', 'admin123')

    // Comprobar
    expect(resultado).toEqual(datos)
    expect(global.fetch.mock.calls[0][0]).toBe('http://localhost:8082/api/v0/auth/login')
  })

  it('con 401 lanza el mensaje del backend', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(401, { mensaje: 'Credenciales incorrectas' }))

    // Actuar y Comprobar
    await expect(login('admin@fjf.cl', 'mala')).rejects.toThrow('Credenciales incorrectas')
  })
})

describe('peticiones con token', () => {
  it('el header lleva "Bearer <token>"', async () => {
    // Preparar
    localStorage.setItem('token', 'mi-token')
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, []))

    // Actuar
    await obtenerPasajes()

    // Comprobar
    const opciones = global.fetch.mock.calls[0][1]
    expect(opciones.headers.Authorization).toBe('Bearer mi-token')
  })

  it.each([401, 403])('un %i borra la sesión', async (status) => {
    // Preparar
    localStorage.setItem('token', 'vencido')
    localStorage.setItem('rol', 'ADMIN')
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(status, ''))

    // Actuar y Comprobar
    await expect(obtenerPasajes()).rejects.toThrow('Tu sesión expiró')
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('rol')).toBeNull()
  })

  it('un 404 lanza el mensaje y no borra la sesión', async () => {
    // Preparar
    localStorage.setItem('token', 'mi-token')
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(404, { mensaje: 'Pasaje no encontrado' }))

    // Actuar y Comprobar
    await expect(obtenerPasaje(99)).rejects.toThrow('Pasaje no encontrado')
    expect(localStorage.getItem('token')).toBe('mi-token')
  })

  it('si el error viene como texto simple también lo muestra', async () => {
    // Preparar
    const respuesta = { ok: false, status: 404, text: async () => 'No se encontró el avión.' }
    vi.spyOn(global, 'fetch').mockResolvedValue(respuesta)

    // Actuar y Comprobar
    await expect(eliminarAvion(99)).rejects.toThrow('No se encontró el avión.')
  })

  it('si el backend está apagado muestra un mensaje claro', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))

    // Actuar y Comprobar
    await expect(obtenerPasajes()).rejects.toThrow('No se pudo conectar con el servidor')
  })

  it('cada función usa su método y endpoint', async () => {
    // Preparar
    vi.spyOn(global, 'fetch').mockResolvedValue(crearRespuesta(200, {}))

    // Actuar
    await crearPasaje({ origenPasaje: 'Lima' })
    await cambiarEstadoPasaje(5)

    // Comprobar
    const [crear, cambiar] = global.fetch.mock.calls
    expect(crear[0]).toBe('http://localhost:8086/api/pasajes/createpasaje')
    expect(crear[1].method).toBe('POST')
    expect(crear[1].body).toBe('{"origenPasaje":"Lima"}')
    expect(cambiar[0]).toBe('http://localhost:8086/api/pasajes/5/toggle')
    expect(cambiar[1].method).toBe('PATCH')
  })
})
