# scheduling-bff

| | Desarrollo | Contenedor |
|---|---|---|
| Puerto | 3003 | 4002 |

## Cómo ejecutarlo

Requisitos: Node 24 y pnpm.

**Primera vez.** Crea el `.env` y genera las claves de sesión:

```bash
pnpm install
pnpm bootstrap
pnpm keys
```

`pnpm keys` genera un par de claves Ed25519. Guarda `JWT_PRIVATE_KEY` en el `.env` de este repo y `JWT_PUBLIC_KEY` en el `.env` de `../scheduling-service` y de `../notifications-service`. Esos dos repos deben tener su `.env` creado antes (`pnpm bootstrap` en cada uno).

**Desde la segunda vez:**

```bash
pnpm dev
```

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca en modo watch (`nest start --watch`) |
| `pnpm build` | Compila a `dist/` |
| `pnpm start` | Ejecuta lo compilado en `dist/` |
| `pnpm lint` | Revisa los tipos (`tsc --noEmit`) |
| `pnpm test` | Pruebas unitarias con cobertura (mínimo 80 %) |
| `pnpm test:e2e` | Pruebas e2e con los servicios simulados |
| `pnpm keys` | Genera las claves de sesión y las reparte a los tres repos |

## Ejecutar con Docker

Alternativa a `pnpm dev`: el BFF corre en un contenedor, sin usar Node local, en el puerto 4002.

```bash
docker compose up --build
```

## Variables de entorno

Se validan al arrancar. `.env.example` trae todas.

| Variable | Para qué sirve |
|---|---|
| `PORT`, `NODE_ENV`, `LOG_LEVEL` | Puerto, entorno y nivel de logs |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma |
| `CORE_SERVICE_URL` | Dirección de `scheduling-service` |
| `NOTIFICATIONS_SERVICE_URL` | Dirección de `notifications-service` |
| `UPSTREAM_TIMEOUT_MS` | Tiempo máximo de espera por cada llamada a un servicio |
| `UPSTREAM_RETRIES` | Reintentos de las lecturas (`GET`) cuando un servicio falla |
| `JWT_PRIVATE_KEY`, `JWT_KEY_ID` | Clave y identificador con que se firma el token |
| `JWT_TTL_SECONDS` | Vida del token en segundos (por defecto 1800) |
| `SWAGGER_ENABLED` | Publica la documentación en `/api/docs`. Viene activa (`true`); con `false` se apaga |

## Autenticación

1. `GET /api/v1/auth/users` (pública): devuelve el nombre y el rol del personal, sin datos de acceso.
2. `POST /api/v1/auth/session` con `{ userId, code }` (pública, máximo 10 intentos por minuto): el núcleo compara el código con su hash y el BFF responde `{ token, expiresIn, user }`. El token es un JWT EdDSA con `sub`, `name`, `role` y `centerId`.
3. `POST /api/v1/auth/refresh` (con token vigente): entrega un token nuevo y vuelve a leer al usuario. Si el token venció, responde 401.
4. El resto de las rutas exige el encabezado `Authorization: Bearer <token>`. Quién actúa y si puede ver el panel de jefatura se deduce del token, no de lo que envíe el cliente.

Hacia `scheduling-service` y `notifications-service` el BFF reenvía el mismo token del usuario. Solo para listar al personal y validar el código antes del login firma un token de servicio de 60 segundos (`role: service`), que esos servicios aceptan únicamente en esas dos rutas. La clave privada vive solo en el BFF; los otros servicios tienen la pública.

## Respuestas cuando un servicio interno falla

El BFF llama a `scheduling-service` y a `notifications-service`. Según cómo falle el servicio, responde así:

| Qué pasó con el servicio | Qué responde el BFF |
|---|---|
| Respondió un error 4xx (por ejemplo 404 o 409) | El mismo código y el mismo mensaje |
| Respondió un error 5xx | 502 |
| No respondió dentro de `UPSTREAM_TIMEOUT_MS` | 504 |
| No se pudo conectar (servicio caído) | 503 |

En los casos 502, 503 y 504 el cuerpo no incluye detalles internos del servicio.

Antes de responder un error 5xx, un timeout o una caída, las lecturas (`GET`) se reintentan hasta `UPSTREAM_RETRIES` veces, con una espera que se duplica en cada intento (100 ms, 200 ms, …). Las escrituras (`POST`, `PATCH`) nunca se reintentan, para no repetir una acción.

## Cambios en vivo

`GET /api/v1/events` (SSE, con `Authorization: Bearer`) abre una conexión por pestaña. Cada cambio de estado, oferta, respuesta o recordatorio se publica a las demás sesiones del mismo centro, y cada 25 segundos se envía una señal para mantener la conexión abierta.

Los eventos viven en la memoria del proceso, así que funciona con una sola instancia del BFF. Con varias instancias, un evento solo llegaría a las sesiones conectadas a la instancia que lo recibió; haría falta un canal compartido (por ejemplo Redis).

## Estado y versión

`GET /api/v1/health` es público (sin token) y responde con la versión del BFF y la de los otros servicios:

```json
{
  "status": "ok",
  "service": "scheduling-bff",
  "version": "1.0.0",
  "services": {
    "scheduling-service": { "status": "up", "version": "1.0.0" },
    "notifications-service": { "status": "up", "version": "1.0.0" }
  }
}
```

`status` es `degraded` si algún servicio no responde. Las versiones salen del `package.json` de cada servicio. Para los chequeos de Docker y de infraestructura hay `GET /health/live` y `GET /health/ready`.

## Estructura

```
src/
  auth/ schedule/ slots/ reminders/ dashboard/ catalogs/ events/   un módulo por área
    domain/           errores y puertos; no depende de nada
    application/      casos de uso y DTOs; solo depende de domain
    infrastructure/   controladores y clientes HTTP hacia los servicios
  shared/             configuración, token, guards, interceptores y bus de eventos
test/                 pruebas e2e con servicios simulados
```

Reglas:

- El BFF no tiene base de datos: todos los datos vienen de `scheduling-service` o de `notifications-service`.
- Los filtros y la paginación (profesional, estado, riesgo, hora, día, página) se envían tal cual al núcleo, que los aplica sobre todos los datos.
- Un módulo no importa carpetas internas de otro módulo. Lo que comparten dos módulos sube a `shared/`.
- Las constantes van en carpetas `constants/`, nunca al inicio de un archivo.

## Logs

Un interceptor registra cada request y response, y otro registra cada error. Los campos `token`, `password`, `authorization` y `cookie` se ocultan en los logs, y `code` también en los requests. Cada línea es un objeto JSON, también en desarrollo.
