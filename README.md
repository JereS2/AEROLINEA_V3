# FJF Airlines 

Sitio de la aerolínea FJF Airlines hecho con **React + Vite + Bootstrap 5** para el Examen Final de DSY1104 (Duoc UC).
El login, el registro, los pasajes y los aviones se conectan por REST a un backend Spring Boot (microservicios con JWT).
Los vuelos, destinos, reservas, usuarios del panel y blogs siguen guardados en localStorage (`src/data/db.js`).

## Cómo levantar el backend

Con Docker abierto, en la carpeta del repositorio `aerolinea-backend-jwt`:

```bash
docker compose up -d
```

El front llama directo a cada microservicio (no usa el gateway):

| Microservicio | Puerto | Swagger |
|---|---|---|
| Personal (login y registro) | 8082 | http://localhost:8082/swagger-ui/index.html |
| Pasajes | 8086 | http://localhost:8086/swagger-ui.html |
| Aviones | 8084 | http://localhost:8084/swagger-ui.html |

## Cómo ejecutar el front

```bash
npm install
npm run dev          # abre el sitio en http://localhost:5173
npm run build        # genera la versión final en dist/
```

## Configurar la URL del backend

En local no hace falta configurar nada: el front usa `http://localhost`.

Para desplegar en AWS se crea un archivo `.env.production` (hay un ejemplo en `.env.example`) antes de compilar:

```
VITE_API_HOST=http://IP_PUBLICA
```

```bash
npm run build
```

La dirección va sin puerto y sin `/` al final. Si cambia la IP, hay que volver a correr `npm run build`.

## Usuarios de prueba

| Rol | Correo | Contraseña | Qué puede hacer |
|---|---|---|---|
| ADMIN | `admin@fjf.cl` | `admin123` | Ve y administra todo el panel |
| VENDEDOR | `vendedor@fjf.cl` | `vendedor123` | Dashboard, pasajes, vuelos y reservas (solo lista y detalle) |
| CLIENTE | `cliente@fjf.cl` | `cliente123` | Solo la tienda, no entra a `/admin` |

Los usuarios creados en el panel admin son locales y no sirven para iniciar sesión: para eso se usa el Registro.

## Cómo correr los tests

```bash
npm run test:run     # corre las pruebas una vez
npm run coverage     # pruebas + reporte de cobertura (carpeta coverage/, mínimo 70 %)
```

Los tests simulan el backend, por eso no necesitan Docker.

Pago simulado: cualquier tarjeta de 16 dígitos es aprobada, salvo las que terminan en `0000`, que se rechazan.

## Estructura

```
src/
  data/          datosIniciales.js (datos de ejemplo) y db.js (CRUD en localStorage)
  services/      api.js (funciones fetch que llaman al backend)
  utils/         validaciones y cálculos de la reserva
  context/       AuthContext (sesión) y ReservaContext (reserva en curso)
  components/    componentes reutilizables (VueloCard, MapaAsientos, LoginForm…)
  pages/tienda/  vistas públicas
  pages/admin/   panel de administración (ADMIN y VENDEDOR)
  tests/         pruebas con Vitest y React Testing Library
```

El detalle de la conexión con el backend está en [docs/INTEGRACION.md](docs/INTEGRACION.md).

## Tecnologías

- React 19, React Router, Vite
- fetch y JWT para conectarse al backend Spring Boot
- Bootstrap 5 y Bootstrap Icons
- qrcode.react (QR del pase de abordar)
- Vitest, React Testing Library y @vitest/coverage-v8

## Integrantes

- Jeremías Salinas
- Felipe Olguín
- Fernando Pérez
