# Integración del front con el backend

Todas las llamadas están en `src/services/api.js`.
El "rol requerido" es el que exige el front con `RutaProtegida`.

| Pantalla del front | Función de api.js | Método + endpoint | Rol requerido | Resultado esperado |
|---|---|---|---|---|
| Login (`/login`) | `login` | POST `http://localhost:8082/api/v0/auth/login` | Público | 200 con token y rol. 401: "Credenciales incorrectas" |
| Registro (`/registro`) | `registrar` | POST `http://localhost:8082/api/v0/auth/register` | Público | 201, queda con sesión iniciada. 409: "El correo ya está registrado" |
| PasajesAdmin (`/admin/pasajes`) | `obtenerPasajes` | GET `http://localhost:8086/api/pasajes/allpasajes` | ADMIN o VENDEDOR | 200, tabla con los pasajes |
| DetallePasaje (`/admin/pasajes/:id`) | `obtenerPasaje` | GET `http://localhost:8086/api/pasajes/{id}` | ADMIN o VENDEDOR | 200 con el pasaje. 404: mensaje de error |
| NuevoPasaje (`/admin/pasajes/nuevo`) | `crearPasaje` | POST `http://localhost:8086/api/pasajes/createpasaje` | ADMIN | 201, vuelve a la lista |
| PasajesAdmin, botón Cambiar estado | `cambiarEstadoPasaje` | PATCH `http://localhost:8086/api/pasajes/{id}/toggle` | ADMIN | 200, queda Vendido. 409 si ya estaba vendido |
| PasajesAdmin, botón Eliminar | `eliminarPasaje` | DELETE `http://localhost:8086/api/pasajes/{id}` | ADMIN | 204, se quita de la tabla. 409 si está vendido |
| AvionesAdmin (`/admin/aviones`) | `obtenerAviones` | GET `http://localhost:8084/api/aviones/listar` | ADMIN | 200, tabla con los aviones |
| AvionesAdmin, formulario | `crearAvion` | POST `http://localhost:8084/api/aviones/crearAvion` | ADMIN | 201, aparece en la tabla |
| AvionesAdmin, botón Cambiar estado | `cambiarEstadoAvion` | POST `http://localhost:8084/api/aviones/{id}/actualizarEstado` | ADMIN | 200, cambia entre Disponible y En vuelo. 409 o 422 si no cumple las reglas |
| AvionesAdmin, botón Eliminar | `eliminarAvion` | DELETE `http://localhost:8084/api/aviones/{id}` | ADMIN | 200, se quita de la tabla. 409 si está en vuelo |

## Notas

- Las llamadas de pasajes y aviones llevan el header `Authorization: Bearer <token>`.
- Si una de esas llamadas responde 401 o 403, se borra la sesión y se pide iniciar sesión otra vez.
- Pasajes responde los errores como `{ mensaje }` y aviones como texto simple. `api.js` acepta los dos.
- `GET /api/aviones/listar` respondió 200 también sin token. La pantalla se protege igual en el front.
- La fecha de un pasaje debe ser posterior a hoy y un avión nuevo debe tener 0 horas de vuelo (reglas del backend).
- Los códigos de éxito de la tabla se probaron en el navegador con el backend real, igual que el 401 de login, el 409 de registro, el 404 de pasaje y el 409 al eliminar un avión en vuelo.
- El 409 de pasajes vendidos y el 409/422 al cambiar estado de un avión vienen del Swagger (no se probaron).
