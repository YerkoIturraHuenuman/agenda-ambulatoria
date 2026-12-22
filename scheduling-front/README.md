# scheduling-front

| | Desarrollo | Contenedor |
|---|---|---|
| Puerto | 3000 | 3002 |

## Cómo ejecutarlo

Requisitos: Node 24 y pnpm. Deben estar en marcha `scheduling-service`, `notifications-service` y `scheduling-bff`.

**Primera vez:**

```bash
pnpm install
pnpm bootstrap
```

**Desde la segunda vez:**

```bash
pnpm dev
```

Abre http://localhost:3000. Los códigos de acceso de prueba están en el README de la raíz del proyecto.

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca en modo desarrollo (`next dev -p 3000`) |
| `pnpm build` | Compila para producción |
| `pnpm start` | Sirve lo compilado |
| `pnpm lint` | Revisa los tipos (`tsc --noEmit`) |

## Ejecutar con Docker

Alternativa a `pnpm dev`: el front corre en un contenedor, sin usar Node local, en el puerto 3002.

```bash
docker compose up --build
```

## Variables de entorno

| Variable | Para qué sirve |
|---|---|
| `NEXT_PUBLIC_BFF_URL` | Dirección del BFF que usa el navegador. Se lee al compilar. La imagen de Docker usa `/api/v1` (mismo origen) |
| `BFF_URL` | Dirección del BFF que usa el servidor de Next.js en las server actions. Por defecto `http://localhost:3003/api/v1` |

## Cómo habla con el BFF

- **Lecturas** (agenda, cupos, recordatorios, panel): `fetch` desde el navegador con TanStack Query (`services/http-client.ts`).
- **Escrituras** (iniciar y renovar sesión, cambiar el estado de una cita, ofrecer un cupo, registrar una respuesta, generar y enviar recordatorios): server actions de Next.js. Reciben el token como argumento y llaman al BFF.
- **Cambios en vivo**: una conexión SSE a `/events` (`services/event-stream.ts`). Si se corta, reconecta con una espera cada vez mayor y refresca los datos al volver.
- **Sesión**: el token se guarda solo en la memoria del navegador. Si el BFF responde 401, la sesión se cierra.

## Filtros y paginación

El front no filtra ni pagina los datos en el navegador: cada filtro y cada página nueva se piden al BFF, que los aplica sobre todos los datos. Así los resultados son completos aunque las listas se carguen por partes.

| Pantalla | Carga por partes | Filtros que se envían al servidor |
|---|---|---|
| Agenda | 4 salas por vez, al bajar | Profesional, estado, riesgo de inasistencia, hora |
| Cupos liberados | 12 cupos por vez, al bajar | Pestaña (por ofrecer, recuperados, todos), profesional, día, hora, orden por día |
| Recordatorios | Por páginas | Pestaña (por enviar, enviados, todos) y búsqueda |
| Panel de jefatura | Por páginas, en el historial de ofertas y el detalle de pérdidas | Respuesta de la oferta y búsqueda |

Cada filtro aplicado se muestra como una etiqueta con una X para quitarlo por separado (`components/ui/active-filters.tsx`). Las búsquedas esperan un instante antes de enviarse para no pedir datos con cada letra.

## Estado y versión

`GET /health` responde `{ status, service, version }` con la versión del `package.json`, sin sesión. Está publicada en el mismo dominio que el front.

## Pantallas

| Historia | Ruta | Qué permite |
|---|---|---|
| H1, H2 | `/schedule` | Ver las citas del día con su estado y riesgo, y cambiar el estado con solo las transiciones válidas |
| H3, H4 | `/slots` | Ver los cupos liberados, a quién ofrecerlos y registrar la respuesta. `?slot=ID` abre un cupo directamente |
| H5 | `/dashboard` | Panel de jefatura |
| Extra | `/reminders` | Ver los recordatorios ordenados por inasistencias, de más a menos, y enviarlos. Acepta `?date`, `?filter` y `?search` para abrir la lista ya filtrada |

## Estructura

```
app/
  (schedule)/ (slots)/ (dashboard)/ (reminders)/   un módulo por área
    (pages)/<página>/page.tsx                      el contenido de la página; llama a sus hooks
    (pages)/<página>/layout.tsx                    título de la pestaña
    (pages)/<página>/_components/                  piezas visuales de esa página
    (pages)/<página>/_containers/                  secciones que juntan varios componentes
    (pages)/<página>/_hooks/                       estado, datos y cálculos de esa página
    _services/<recurso>/                           .service (llamadas al BFF) y .actions (server actions)
    _types/ _utils/ _constants/                    tipos, funciones puras y constantes del módulo
components/ hooks/ services/ types/ utils/ constants/   lo que comparten varios módulos
```

Reglas:

- Los archivos `.tsx` no tienen estado ni llaman a servicios: eso va en los hooks.
- `_services` solo contiene llamadas al BFF. Los tipos van en `_types`.
- `_services` y `_utils` son TypeScript puro, sin React.
- Las constantes van en `constants/` o en `_constants/` del módulo, nunca al inicio de un archivo ni dentro de la página.
- Un módulo no importa de otro módulo. Lo que comparten sube a la carpeta global.
