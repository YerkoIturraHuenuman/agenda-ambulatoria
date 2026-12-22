# notifications-service

| | Desarrollo | Contenedor |
|---|---|---|
| Puerto | 3002 | 4202 |
| Base de datos | PostgreSQL en `localhost:5433` | PostgreSQL en el mismo despliegue |

## Cómo ejecutarlo

Requisitos: Node 24, pnpm y Docker.

**Primera vez.** Crea el `.env`, levanta Postgres y aplica las migraciones:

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
| `pnpm migration:run` | Aplica las migraciones pendientes |
| `pnpm migration:status` | Muestra qué migraciones están aplicadas |
| `pnpm migration:create` | Crea una migración vacía para editarla a mano |
| `pnpm db:up` | Solo levanta Postgres |
| `pnpm db:reset` | Borra la base y vuelve a aplicar las migraciones (queda sin datos) |

## Ejecutar con Docker

Alternativa a `pnpm dev`: la API y Postgres corren en contenedores, sin usar Node local. La API queda en el puerto 4202.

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
| `REFERENCE_NOW` | Fecha y hora simuladas como "ahora" |
| `SWAGGER_ENABLED` | Publica la documentación en `/docs`. Viene activa (`true`); con `false` se apaga |

`JWT_PUBLIC_KEY` la escribe `pnpm keys`, que se ejecuta desde `scheduling-bff`.

## API

Prefijo `/api/v1`. Todas las rutas, salvo `/health/*`, exigen `Authorization: Bearer <token>` con el token que firma el BFF.

| Ruta | Qué hace |
|---|---|
| `POST /reminders/generate` | Arma la cola de recordatorios del día, de mayor a menor riesgo de inasistencia. Se puede repetir: vuelve a calcular el riesgo y no toca los recordatorios ya enviados |
| `GET /reminders` | Lista la cola con paginación, filtro por estado y búsqueda |
| `POST /reminders/:id/send` | Envía el recordatorio por el canal simulado. Solo se puede enviar una vez; un segundo envío responde 409 |

El riesgo de inasistencia son 2 o más inasistencias en los últimos 90 días (R7). La cola se ordena por más inasistencias primero; si hay empate, por la cita más temprana.

## Estado y versión

`GET /api/v1/health` (sin token) responde `{ status, service, version }`, con la versión del `package.json`. Para los chequeos de Docker y de infraestructura hay `GET /health/live` y `GET /health/ready` (este último comprueba la base de datos). El servicio no está publicado en internet: su estado se ve a través del BFF.

## Estructura

```
src/
  reminders/          módulo de recordatorios
    domain/           entities (modelos), rules (reglas de negocio), errors y ports; no depende de nada
    application/      casos de uso, DTOs y mappers (DTO a modelo); solo depende de domain
    infrastructure/   controladores, repositorios y canal de envío
  shared/             configuración, base de datos, guards e interceptores
prisma/               esquema y migraciones
test/                 pruebas e2e
```

Reglas:

- El dominio no depende de Nest ni de la base de datos.
- El controlador recibe un DTO. El caso de uso lo convierte en un modelo con un mapper y, desde ahí, trabaja solo con modelos.
- Las constantes van en carpetas `constants/`, nunca al inicio de un archivo.
- Todo el acceso a datos usa Prisma Client. El esquema cambia solo con migraciones.
- Los logs (pino) registran cada request, response y error, con los datos sensibles ocultos. Cada línea es un objeto JSON, también en desarrollo.

## Nombres en la base de datos

La clave primaria es `id_reminder`. Las referencias a datos de otros servicios llevan el nombre de la clave original (`id_appointment`, `id_center`, `id_identifier_type`, `id_user_sent_by`). No son claves foráneas, porque esos datos viven en la base de otro servicio. El código y la API usan siempre `id`; Prisma traduce con `@map`.
