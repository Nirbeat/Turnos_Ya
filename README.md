# TurnosYa

Aplicación web para reservar, confirmar y cancelar turnos de una clínica.
Proyecto base para las clases de **Testing QA Manual**: el flujo principal
funciona y las fallas intencionales están registradas en
[`docs/BUGS.md`](docs/BUGS.md) para irlas corrigiendo durante el curso.

## Stack

- Node.js + Express 4
- ES Modules (`"type": "module"`)
- MongoDB Atlas + Mongoose
- Handlebars (`express-handlebars`)
- JWT en cookie HttpOnly
- CSS propio, sin CDN
- Swagger UI + OpenAPI 3

## Funcionalidades

- Registro de usuarios con validaciones.
- Login y logout con JWT.
- Consulta de horarios por día.
- Reserva de turnos con control de disponibilidad.
- Confirmación con código único.
- Listado de “Mis turnos”.
- Cancelación con anticipación mínima.
- Descuento del 30 % para jubilados.
- Seed con usuarios, horarios y turnos de ejemplo.
- Documentación interactiva en `/api-docs`.
- Reporte de bugs en `docs/BUGS.md`.

## Requisitos

- Node.js 20 o superior.
- Una base de datos MongoDB Atlas (o una URI de MongoDB compatible).

## Instalación

```bash
cd TurnosYa
npm install
```

Crear el archivo de entorno:

```bash
# Linux / macOS
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Editar `.env` y completar como mínimo:

```env
MONGODB_URI=mongodb+srv://USUARIO:PASSWORD@CLUSTER.mongodb.net/turnosya?retryWrites=true&w=majority
JWT_SECRET=un-secreto-largo-y-dificil-de-adivinar
```

Para generar un secreto:

```bash
node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(48).toString('hex'));"
```

### Configurar MongoDB Atlas

1. Crear un cluster gratuito en [MongoDB Atlas](https://www.mongodb.com/atlas).
2. En **Database Access**, crear un usuario con contraseña.
3. En **Network Access**, habilitar la IP desde la que se va a usar la app.
   Para desarrollo se puede usar `0.0.0.0/0`.
4. En **Connect → Drivers**, copiar la cadena de conexión.
5. Reemplazar `<password>` y agregar el nombre de la base al final, por
   ejemplo `turnosya`.
6. Pegar la cadena completa en `MONGODB_URI`.

## Cargar datos de prueba

```bash
npm run seed
```

El seed es idempotente: crea lo que falta y no duplica usuarios ni turnos.

Para reiniciar la base y volver a cargar todo desde cero:

```bash
npm run seed:reset
```

> `seed:reset` elimina usuarios, horarios y turnos existentes.

### Cuentas de prueba

| Nombre | Email | Contraseña | Edad |
| --- | --- | --- | --- |
| Paciente Demo | `paciente@turnosya.com` | `Clave123` | 34 |
| Marta Gómez | `marta.gomez@turnosya.com` | `Clave123` | 70 |
| Elena Ruiz | `elena.ruiz@turnosya.com` | `Clave123` | 65 |

## Ejecutar

```bash
# Desarrollo, con recarga automática
npm run dev

# Producción / ejecución normal
npm start
```

Abrir:

- Aplicación: <http://localhost:3000>
- Swagger: <http://localhost:3000/api-docs>
- OpenAPI YAML: <http://localhost:3000/api-docs/openapi.yaml>

## Rutas principales

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/` | Redirige según la sesión. |
| GET / POST | `/registro` | Formulario y alta de usuario. |
| GET / POST | `/login` | Formulario e inicio de sesión. |
| POST | `/logout` | Cierra sesión y borra la cookie. |
| GET | `/horarios?fecha=YYYY-MM-DD` | Horarios del día elegido. |
| GET | `/turnos/reservar/:slotId` | Formulario de reserva. |
| POST | `/turnos/reservar` | Confirma la reserva. |
| GET | `/turnos/confirmacion/:codigo` | Confirmación del turno. |
| GET | `/mis-turnos` | Turnos del usuario logueado. |
| POST | `/mis-turnos/:id/cancelar` | Cancela un turno. |
| GET | `/api-docs` | Swagger UI. |
| GET | `/api-docs/openapi.yaml` | Especificación OpenAPI en YAML. |

## Autenticación

- Al iniciar sesión se firma un JWT con el ID del usuario.
- El token se guarda en la cookie `token` con `HttpOnly`, `SameSite=Lax` y
  `Secure` cuando `NODE_ENV=production`.
- En cada request, el middleware verifica el token y carga el usuario desde
  MongoDB.
- Los datos sensibles, como la contraseña, nunca llegan a las vistas.
- Al cerrar sesión se borra la cookie. No hay lista de revocación en servidor:
  si el token todavía no expiró, seguiría siendo válido si se reutiliza.
- Los mensajes de éxito o error se guardan en una cookie flash de vida corta,
  no en una sesión de servidor.

## Arquitectura

Flujo de una petición:

```text
router → middleware → controller → service → repository → DAO → model
```

- **routes:** un router por grupo de endpoints.
- **controllers:** traducen HTTP, validan DTOs y eligen la vista o redirección.
- **services:** reglas de negocio, precios, reservas y cancelaciones.
- **repositories:** consultas de dominio y mapeo a entidades simples.
- **dao:** acceso directo a Mongoose.
- **models:** esquemas e índices de MongoDB.
- **dtos:** contratos de entrada y salida.

```text
src/
├─ config/          Variables de entorno, conexión y constantes
├─ models/          User, Slot y Appointment
├─ dao/             Consultas Mongoose
├─ repositories/    Mapeo y consultas de dominio
├─ services/        Reglas de negocio
├─ dtos/            DTOs de autenticación, horarios y turnos
├─ validators/      Validaciones de formularios
├─ controllers/     Controladores HTTP
├─ middlewares/     JWT, flash y errores
├─ routes/          Routers por grupo
├─ utils/           Fechas, passwords, códigos y JWT
├─ public/          CSS y JavaScript del cliente
├─ views/           Layouts, partials y vistas Handlebars
├─ app.js
└─ server.js
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia la app. |
| `npm run dev` | Inicia con recarga automática (`node --watch`). |
| `npm run seed` | Carga datos de prueba sin borrar lo existente. |
| `npm run seed:reset` | Reinicia las colecciones y vuelve a cargar todo. |

## Documentación de bugs

Las fallas intencionales están en [`docs/BUGS.md`](docs/BUGS.md), con pasos
para reproducirlas, resultado esperado y estado. El archivo está pensado como
material interno del docente. Si los alumnos van a buscar los bugs por su
cuenta, conviene quitarlo del repositorio antes de compartirlo.

## Alcance

Incluye:

- Registro, login y logout.
- Horarios, reserva y confirmación.
- Mis turnos y cancelación.
- Descuento para jubilados.
- Control de cupo por horario.
- Documentación Swagger.

No incluye:

- Verificación de email.
- Recuperación de contraseña.
- Pagos.
- Historia clínica.
- Envío de SMS.
- App móvil.
- Refresh tokens o revocación de JWT.

## Notas para QA

- Ejecutar `npm run seed:reset` antes de una sesión de pruebas para partir de
  un estado conocido.
- Las fechas se manejan en `America/Argentina/Buenos_Aires`.
- El importe base se configura con `TURN_PRICE` (por defecto `10000`).
- La ventana de cancelación se anuncia como 24 horas en la interfaz.
- Los horarios se generan para los próximos 7 días.
