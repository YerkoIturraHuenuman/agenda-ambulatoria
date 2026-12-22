# scheduling-service

| | Desarrollo | Contenedor |
|---|---|---|
| Puerto | 3001 | 4102 |
| Base de datos | PostgreSQL en `localhost:5432` | PostgreSQL en el mismo despliegue |

## Cómo ejecutarlo

Requisitos: Node 24, pnpm y Docker.

**Primera vez.** Crea el `.env`, levanta Postgres, aplica las migraciones y carga los datos:

```bash
pnpm install
pnpm bootstrap
```

**Desde la segunda vez.** Levanta Postgres y arranca en modo watch:

```bash
pnpm dev
```

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Levanta Postgres y arranca en modo watch (`nest start --watch`) |
| `pnpm build` | Compila a `dist/` |
| `pnpm start` | Ejecuta lo compilado en `dist/` |
| `pnpm lint` | Revisa los tipos (`tsc --noEmit`) |
| `pnpm test` | Pruebas unitarias con cobertura (mínimo 80 %) |
| `pnpm test:e2e` | Pruebas e2e contra un Postgres real |
| `pnpm migration:run` | Aplica las migraciones pendientes (`prisma migrate deploy`) |
| `pnpm migration:status` | Muestra qué migraciones están aplicadas |
| `pnpm migration:create` | Crea una migración vacía para editarla a mano |
| `pnpm seed` | Carga catálogos, agenda, lista de espera e historial desde `data/` |
| `pnpm db:up` | Solo levanta Postgres |
| `pnpm db:reset:local` | Borra la base y vuelve a cargar los datos, ejecutando el código fuente |
| `pnpm db:reset` | Hace lo mismo con el código compilado; es el que usa el despliegue |

El seed deja como cupo liberado cada cita que ya viene cancelada en `data/agenda.csv` y que tiene 60 minutos o más de margen respecto a `REFERENCE_NOW` (regla R2).

## Ejecutar con Docker

Alternativa a `pnpm dev`: la API y Postgres corren en contenedores, sin usar Node local. La API queda en el puerto 4102.

1. Carga los datos iniciales:

```bash
docker compose --profile seed run --rm seed
```

2. Levanta la API:

```bash
docker compose --profile app up --build
```

## Variables de entorno

Se validan al arrancar. `.env.example` trae todas. La base de datos no usa contraseña.

| Variable | Para qué sirve |
|---|---|
| `PORT`, `NODE_ENV`, `LOG_LEVEL` | Puerto, entorno y nivel de logs |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME` | Dirección de Postgres y nombre de la base |
| `DB_POOL_MAX`, `DB_SSL` | Máximo de conexiones y uso de SSL |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma |
| `JWT_PUBLIC_KEY` | Clave con que se verifica el token que firma el BFF |
| `JWT_PUBLIC_KEY_PREVIOUS` | Clave anterior; se acepta mientras se rota la clave |
| `REFERENCE_NOW` | Fecha y hora simuladas como "ahora"; si está vacía se usa la hora real de America/Santiago |
| `SEED_STAFF_CODES` | Opcional. Reemplaza los códigos de acceso del personal que carga el seed; si no se define, se usan los de demostración incluidos en el código |
| `SWAGGER_ENABLED` | Publica la documentación en `/docs`. Viene activa (`true`); con `false` se apaga |

`JWT_PUBLIC_KEY` la escribe `pnpm keys`, que se ejecuta desde `scheduling-bff`.

## API

Prefijo `/api/v1`. Todas las rutas, salvo `/health/live` y `/health/ready`, exigen `Authorization: Bearer <token>` con el token que firma el BFF. Quién actúa y su rol se deducen del token. El panel de jefatura exige el rol `manager`.

| Historia | Ruta | Reglas |
|---|---|---|
| H1 Agenda del día | `GET /schedule` | R6, R7 |
| H2 Llegó, no asistió, canceló | `PATCH /appointments/:id/status` | R1, R2 |
| H3 A quién ofrecer un cupo | `GET /slots`, `GET /slots/:id/candidates` | R2, R3, R4 |
| H4 Respuesta y siguiente persona | `POST /slots/:id/offers`, `GET /slots/:id/offers`, `POST /offers/:id/response` | R5 |
| H5 Panel de jefatura | `GET /dashboard/summary`, `GET /dashboard/lost`, `GET /dashboard/offers` | R2, R5 |
| Extra: recordatorios | `GET /reminders/candidates` | R7 |
| Acceso del personal | `GET /users`, `POST /users/verify-access-code` | |

### Parámetros de `GET /schedule`

| Parámetro | Obligatorio | Efecto |
|---|---|---|
| `date`, `centerId` | Sí | Día y centro a consultar |
| `professionalId` | No | Solo las citas de ese profesional |
| `status` | No | Solo las citas en ese estado |
| `riskOnly=true` | No | Solo las citas de personas con riesgo de inasistencia |
| `hour` (0 a 23) | No | Solo las citas que empiezan en esa hora |
| `limit` (1 a 24), `cursor` | No | Paginación por salas: `nextCursor` de la respuesta se envía como `cursor` para pedir la página siguiente |

La respuesta incluye los conteos por estado (que respetan todos los filtros menos `status`), la lista de profesionales del día y las horas en que hay citas.

### Parámetros de `GET /slots`

| Parámetro | Obligatorio | Efecto |
|---|---|---|
| `centerId` | Sí | Centro a consultar |
| `status` | No | `open` (cupos cuya hora aún no empieza) o `recovered` (cupos ya recuperados); sin valor devuelve todos |
| `professionalId` | No | Solo los cupos de ese profesional |
| `date` | No | Solo los cupos de ese día (`AAAA-MM-DD`) |
| `hour` (0 a 23) | No | Solo los cupos que empiezan en esa hora; exige `date` |
| `order` | No | `asc` (día más cercano primero, por defecto) o `desc` (más lejano primero) |
| `page`, `pageSize` (1 a 48, por defecto 12) | No | Paginación |

La respuesta trae `items`, `total`, `page`, `pageSize` y la lista de profesionales con cupos.

## Dónde está cada regla

| Regla | Dónde |
|---|---|
| R1 estados | `schedule/domain/rules/appointmentStatus.rules.ts` y `appointment.rules.ts` |
| R2 cupo liberado (60 minutos o más) | `schedule/domain/rules/slot.rules.ts` |
| R3 orden de la lista de espera | `waitlist/domain/rules/waitlist.rules.ts` y el índice `order_waitlist_idx` |
| R4 sin choque de horario | `WaitlistRepository` |
| R5 ofertas | `offers/domain/rules/` y los triggers de la migración de ofertas |
| R6 un box, una cita por hora | restricción `EXCLUDE USING gist` `room_appointments_no_overlap` |
| R7 riesgo de inasistencia | `schedule/domain/rules/noShowRisk.rules.ts` |

## Estado y versión

`GET /api/v1/health` (sin token) responde `{ status, service, version }`, con la versión del `package.json`. Para los chequeos de Docker y de infraestructura hay `GET /health/live` y `GET /health/ready` (este último comprueba la base de datos). El servicio no está publicado en internet: su estado se ve a través del BFF.

## Estructura

```
src/
  schedule/ waitlist/ offers/ dashboard/ catalogs/ users/   un módulo por área
    domain/           entities (modelos), rules (reglas de negocio), errors y ports; no depende de nada
    application/      casos de uso, DTOs y mappers (DTO a modelo); solo depende de domain
    infrastructure/   controladores, repositorios y servicios
  shared/             lo que usan 2 o más módulos (configuración, base de datos, guards, interceptores)
prisma/               esquema y migraciones
data/                 datos que carga el seed
test/                 pruebas e2e
```

Reglas:

- El dominio no depende de Nest ni de la base de datos.
- El controlador recibe un DTO. El caso de uso lo convierte en un modelo con un mapper y, desde ahí, trabaja solo con modelos.
- Un módulo no importa carpetas internas de otro módulo. Lo que comparten dos módulos sube a `shared/`.
- Las constantes van en carpetas `constants/`, nunca al inicio de un archivo.
- Todo el acceso a datos usa Prisma Client, sin SQL escrito a mano. Las migraciones son la excepción: llevan lo que Prisma no modela (EXCLUDE, triggers, CHECK, columnas generadas, índices parciales).
- El esquema cambia solo con migraciones (`migrate deploy`), nunca con `db push`.
- Los logs (pino) registran cada request, response y error, con los datos sensibles ocultos. Cada línea es un objeto JSON, también en desarrollo.

## Nombres en la base de datos

La clave primaria de cada tabla se llama `id_<tabla en singular>`. Una clave foránea lleva el mismo nombre que la clave a la que apunta. Si una tabla apunta dos veces a la misma, se agrega el papel al nombre (por ejemplo `id_user_offered_by`). El código y la API usan siempre `id`; Prisma traduce con `@map`.
