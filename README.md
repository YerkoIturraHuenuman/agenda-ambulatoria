# Agenda ambulatoria · No-show: cupos que no se pierden

| Repositorio | Enlace | Qué hace | Puerto |
|---|---|---|---|
| scheduling-front | https://github.com/YerkoIturraHuenuman/scheduling-front | La pantalla que usa el personal | 3000 |
| scheduling-bff | https://github.com/YerkoIturraHuenuman/scheduling-bff | Puerta de entrada de la pantalla; maneja el inicio de sesión | 3003 |
| scheduling-service | https://github.com/YerkoIturraHuenuman/scheduling-service | Agenda, estados, lista de espera, cupos, ofertas y panel | 3001 |
| notifications-service | https://github.com/YerkoIturraHuenuman/notifications-service | Recordatorios, de más a menos riesgo de inasistencia | 3002 |

> **Nota:** la plataforma solo permite entregar un enlace a un repositorio, así que dejé todas estas carpetas juntas en un solo repositorio para cumplir con la entrega: https://github.com/YerkoIturraHuenuman/agenda-ambulatoria. Los repositorios individuales de cada pieza están en la tabla de arriba: ahí se pueden ver sus pipelines y el resto de su trabajo.

## Cómo ejecutarlo y probar

### En local

Necesitas Node 24, pnpm y Docker.

**Primera vez** (hazlo en este orden):

1. Preparar los repos, uno tras otro:

```bash
cd scheduling-service && pnpm install && pnpm bootstrap; cd ..
cd notifications-service && pnpm install && pnpm bootstrap; cd ..
cd scheduling-bff && pnpm install && pnpm bootstrap; cd ..
cd scheduling-front && pnpm install && pnpm bootstrap; cd ..
```

2. Generar las claves de sesión (se guardan solas en los `.env`):

```bash
cd scheduling-bff && pnpm keys
```

3. Iniciar. En cada repo, cada uno en su terminal:

```bash
pnpm dev
```

**Desde la segunda vez:** ya no se repiten los pasos 1 y 2. Solo se corre `pnpm dev` en cada repo.

Abre http://localhost:3000.

**Pruebas automáticas** (los tres servicios exigen 80 % de cobertura o más):

```bash
cd scheduling-service && pnpm test && pnpm test:e2e
cd notifications-service && pnpm test && pnpm test:e2e
cd scheduling-bff && pnpm test && pnpm test:e2e
```

### En ambiente

Está desplegada en https://agenda-cmaurora.duckdns.org. El despliegue usa `infra`, un repo privado mío con la configuración ya lista para desplegar aplicaciones en AWS. Cada push a `main` pasa por CI/CD con GitHub Actions.

### Probar la API en ambiente

Swagger está en https://agenda-cmaurora.duckdns.org/api/docs. El ingreso pide el captcha de Cloudflare, así que no se puede iniciar sesión desde Swagger:

1. Ingresa en la web.
2. Copia el token de sesión desde la consola del navegador:

```js
JSON.parse(localStorage.getItem('session-schedule')).state.token
```

3. En Swagger, pégalo en **Authorize**.

### Códigos de acceso

En local y en ambiente se entra con el nombre y el código:

| Persona | Rol | Código |
|---|---|---|
| Camila Rojas | Secretaría | `246810` |
| Daniela Soto | Secretaría | `135791` |
| Patricia Vidal | Jefatura | `987654` |

Los datos del desafío llevan «hoy» como el 16-12-2026 a las 12:00; el sistema parte de esa hora cada vez que se reinicia el núcleo.

## Decisiones

**Arquitectura**
- **Microservicios**: el núcleo (agenda, cupos y ofertas) y las notificaciones son servicios independientes, cada uno con su propia base de datos. Un BFF (*Backend for Frontend*) es la única puerta de entrada del front. Cada pieza vive en su repo y se construye, prueba y despliega por separado.
- **Backend con arquitectura hexagonal y clean architecture**, por módulos, para que las reglas de negocio no dependan del framework ni de la base de datos.
- **Front con módulos inspirados en DDD**, con la lógica en hooks y no en los componentes, para que cada pantalla quede ordenada y fácil de mantener.
- **Reglas estrictas de código**: antes de programar definí cómo se escribe cada capa del front y del backend, para que todo el proyecto quede legible. Por ejemplo, en el front se detalla cómo deben ser las páginas, los hooks, los componentes, etc.; y en el backend, los casos de uso, los controladores, los repositorios, etc.
- **Reglas de negocio en dos capas, código y base de datos** (*defensa en profundidad*): el código las valida y la base respalda las críticas. R5: un *trigger* impide borrar o reescribir ofertas. R6: una restricción de exclusión impide dos citas en el mismo box a la misma hora. Además, un índice único permite una sola oferta pendiente por cupo, y los estados de R1 solo admiten valores válidos (*check constraints*). El orden de la lista de espera (R3) lo resuelve la consulta a la base.
- **Concurrencia**: las operaciones que modifican datos van en transacciones serializables con reintentos, para que dos personas no se pisen.
- **Idempotencia**: generar los recordatorios dos veces actualiza los existentes (*upsert*) en vez de duplicarlos.
- **Filtros y paginación en el backend**: las listas se cargan por partes (*lazy loading*, *infinite scroll* y paginación) para que sigan rápidas aunque crezcan. El navegador solo conoce lo que ya descargó, así que filtrar allí dejaría fuera lo que aún no llegó y los resultados saldrían incompletos. Por eso cada filtro (profesional, estado, riesgo, hora, día y búsqueda) se aplica en el servidor sobre todos los datos, y al navegador solo llega lo que se muestra. El buscador usa *debounce*: espera 300 ms a que se deje de escribir antes de consultar.
- **Resiliencia**: el BFF llama a los servicios con *timeout* y reintentos solo en lecturas, y expone un *health check* con el estado de cada uno.

**Seguridad y tiempo real**
- **Autenticación por token**: como el acceso es un login simple con un código por persona, ese código se asocia a un token en vez de manejar secretos. Es un JWT con firma asimétrica (EdDSA): solo el BFF puede firmarlo y los servicios solo lo verifican.
- **Antibot con Cloudflare Turnstile**: como la aplicación es pública, se añade una capa de seguridad contra bots. El front genera un token de Cloudflare, el BFF lo valida y recién entonces deja ingresar.
- **Límite de intentos** (*rate limiting*): el ingreso admite 10 por minuto por IP.
- **Cambios en vivo con SSE** (*Server-Sent Events*): para que cada persona que usa el sistema vea al instante los cupos que se liberan y pueda ofrecerlos.

**Stack**
- **Next.js** en el front, como framework de React con rutas por carpetas.
- **NestJS** en el backend, porque es mi framework principal.
- **PostgreSQL** como base de datos, por su soporte de restricciones y triggers, que respaldan las reglas R5 y R6.
- **Prisma** como ORM y para las migraciones, porque es el que más he usado. Todo el acceso a datos pasa por él.
- **Docker** para ejecutar bases y servicios igual en cualquier máquina.
- **AWS** como nube, porque es la que más manejo y ya tengo un repo privado para desplegar aplicaciones ahí.

**Extras**
- **Menú de accesibilidad** para cambiar el tamaño del texto y otras opciones de lectura.
- **Centro de notificaciones** con el historial de avisos, como los cupos que se liberan.
- **Aviso de sesión por vencer**, con opción de renovarla o salir.
- **Buscador y paginación** en todas las tablas.
- **Detalle de cada métrica del panel**, sin salir de la misma pantalla.
- **Video en la pantalla de ingreso.**

**Calidad**
- **Cobertura mínima de 80 %**, sin buscar el 100 %: cubrir todo implicaría probar código del framework que no es del negocio.

## Qué dejé fuera

- Contraseñas: se entra con un código fijo por persona.
- Llamadas o mensajes reales: el aviso se registra, pero nadie es contactado.
- Conexión con la ficha clínica u otros sistemas.
- Varios centros por persona: todas las citas quedaron en `CEN-01`.
- Pruebas automáticas del front: se revisa a mano.

## Cómo usé y validé la IA

Trabajé con Claude Code. Primero planificamos juntos para ordenar la idea y la dividimos por historias de usuario, con una rama por historia. Todas se unen en `develop`, y `develop` se une a `main`.

**Quién hizo qué.**
- **Yo:** definí cómo debía ser el código. Tenía una skill propia que genera la estructura de carpetas del front (inspirada en DDD) y del backend (clean architecture hexagonal), con el detalle de qué va en cada carpeta y las definiciones estrictas del código: las **reglas estrictas de código** descritas en Decisiones.
- **La IA:** escribió el código repetitivo guiada por mis reglas, tanto las de mi skill como las que le iba indicando. Para el diseño del front usó además una skill de diseño.

**Cómo lo validé.**
- Cada regla (R1 a R7) tiene pruebas hechas a partir del texto del PDF, no de lo que la IA suponía.
- Los criterios de aceptación (CA1 a CA5) tienen pruebas automáticas *end to end*: llaman a la API como un cliente real, con una base PostgreSQL de pruebas, nueva en cada ejecución y cargada con los datos del desafío.
- Los criterios de aceptación y las reglas de negocio se probaron en dos etapas: primero la IA actuó como una persona, abriendo el navegador y probando todo; después entré yo y lo verifiqué a mano.
- Cuando algo no cuadraba lo comprobé en la base de datos en vez de confiar en la explicación de la IA.
