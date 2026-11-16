# Guía para desarrolladores de TerraCore

Lo que hay que saber para trabajar en `terracore-back`, `terracore-front` y `terracore-page` sin repetir los tropiezos de las rondas 5 y 6 de remediación (2026-09-29 y 2026-09-30).

> Este documento se escribe a mano y no lo toca el sync diario (`docs-sync.config.yml` solo gestiona `context`, `status`, `roadmap`, `data-model`, `product`, `changelog`, `checkpoint`, `design` y `rollback-main`). Fuente de verdad del comportamiento: el código en `dev`. Si algo de aquí contradice el código o el `CLAUDE.md` del repo, manda el código y el `CLAUDE.md`.

## Dónde está cada cosa

- Reglas de trabajo de cada repo: `CLAUDE.md` en la raíz de `terracore-back`, `terracore-front` y `terracore-page`. Léelo antes de tocar código.
- Contrato de la API y formato de errores: `terracore-back/docs/API.md`.
- Operación del VPS, deploy, backups, colas de Celery: `terracore-back/docs/DEPLOYMENT.md` y, en este repo, `operaciones-2026-09-30.md`.
- Deuda técnica y hallazgos abiertos: `hallazgos-abiertos-2026-09-30.md`.
- Historial de las rondas de remediación: `COORDINACION-REMEDIACION-*.md`.
- Procedimiento de rollback de `main`: `rollback-main-2026-09-26.md`.
- Documentos de toda la organización (`git-flow`, `secrets-organizacion`, `dev-agent`): repo `lumina-w/luminaw-docs`.

## Flujo de ramas y promociones

- Flujo `dev -> stg -> main`. Todo trabajo parte de `dev`, en una rama `<tipo>/<descripcion-corta>`, con un PR por tarea contra `dev`.
- El merge a `dev` es automático: `automerge-dev.yml` arma el squash y GitHub lo completa cuando los checks requeridos están en verde y la rama está al día. Nadie hace push directo a `dev`, `stg` ni `main`.
- `dev -> stg` lo abre y lo mergea `promote-dev-to-stg.yml` (cron diario 10:00 UTC, a veces con horas de retraso; también se puede despachar a mano con `workflow_dispatch`).
- `stg -> main` lo mergea una persona, siempre a mano. **Un merge a `main` despliega a producción** (`cd-production.yml`), así que no es un trámite.
- `dev`, `stg` y `main` tienen historia disjunta. "Iguales" significa mismo contenido: `git diff --name-only origin/stg origin/dev` vacío. No los fusiones ni los resetees para "arreglar" eso.
- El repo `terracore-docs` tiene solo `main`. Sus cambios van por PR contra `main`, que se mergea a mano.

## Trampas conocidas del CI y de las promociones

- **Runner único y compartido.** Los jobs de CI corren en `[self-hosted, build, lumina-w]`: un job a la vez para toda la organización. El 2026-09-30 la cola llegó a tardar cerca de 30 minutos por job.
- **Interbloqueo del job `promote`.** El job `promote / promote` corre en ese mismo runner y, en su paso "Wait for required checks", espera checks del PR de promoción que también necesitan ese runner. Si arranca antes de que esos checks terminen, ocupa el único runner y nada avanza (visto en front y page el 2026-09-30, más de 50 minutos sin progreso).
  - Síntoma: `promote / promote` en progreso, checks del PR en cola, nada corriendo.
  - Salida que funcionó: cancelar el run del promote, abrir a mano el PR `dev -> stg` (título `chore(deploy): promote dev to stg`), esperar a que **todos** sus checks estén completos y en verde y sin nada en cola, y recién entonces despachar `promote-dev-to-stg.yml`. El workflow reutiliza el PR abierto y lo mergea. Nunca mergees `stg` a mano.
  - Arreglo de fondo pendiente en `lumina-w/agents` (`shared-promote-dev-to-stg.yml`): que el job no ocupe el runner mientras espera.
- **`dev` exige "up to date".** Tras cada merge, actualizar la rama del siguiente PR reinicia sus checks. Hazlo solo cuando ese PR ya esté verde por lo demás. Un `ci / gate` rojo sobre un head reemplazado es un run cancelado, no una falla.
- **Otras sesiones mueven `dev`** (Dependabot, agentes, personas) mientras promocionas. Antes de abrir el PR `stg -> main`, repite `git fetch origin dev stg` y `git diff --name-only origin/stg origin/dev` en cada repo. Si `dev` avanzó, repite el ciclo de promoción.
- **`commitlint` de push** revisa cada commit que llega a `dev`. Una línea de más de 100 caracteres en el pie del mensaje de squash falla `footer-max-line-length` (pasó con front #200). No es un check requerido, pero deja el commit en rojo: mantén las líneas del cuerpo del PR y de los commits en 100 caracteres o menos.
- **Título del PR** en Conventional Commits, en inglés, con alcance obligatorio y sin em dash. Es lo que queda en `dev` tras el squash.

## Cómo probar

- Back: `make test`, `ruff check .` y `black --check .` desde la raíz, `python manage.py check` y `makemigrations --check --dry-run` si tocaste modelos.
  - El CI corre PostgreSQL; en local puede correr SQLite. Hay diferencias reales: `DatabaseScheduler.sync()` llama a `close_old_connections()` y, dentro de la transacción de pytest-django, cierra la conexión en PostgreSQL y no en SQLite. Los tests de beat parchean esa llamada en un fixture. Si tocas sync, billing o beat, corre esas pruebas contra PostgreSQL 16 antes de abrir el PR.
  - Para registrar tareas en una app de Celery aislada en un test usa `shared=False`; con el valor por defecto se filtran a la app del proyecto.
- Front: `npm run format:check`, `lint`, `test`, `build` y `type-check`. Los guards y el sync se prueban con el router real (`<App />`) y con Dexie falso; mira `src/test/routeGuardsSession.test.tsx` y `src/test/saludOffline.test.tsx` como modelo.
- Page: `pnpm run format:check`, `lint`, `typecheck`, `test` y `build`; `test:e2e` si tocas markup, navegación o el formulario. En el sandbox de Claude `pnpm run test:e2e` no lanza el navegador (la versión de Chromium instalada no es la que espera Playwright): hay que usar una config temporal que apunte al Chromium instalado.
- Práctica de las rondas 5 y 6: un PR de corrección debe traer pruebas que **fallen sin el cambio**. Cada PR indica cuántas fallan contra `dev` y cuántas son solo guardas de regresión.

## Convenciones de dominio que salieron de las rondas

### Sedes (facilities)
- Listado nuevo sobre un modelo con `facility`: pásalo por `facilities.services.scope_to_permitted_facilities(qs, user)` además del filtro de tenant (regla 11 de seguridad del `CLAUDE.md` del back).
- FK escribible hacia una sede: usa `PermittedFacilityField` (`core/fields.py`), no `PrimaryKeyRelatedField`. Rechaza sedes no permitidas (`facility_not_permitted`) y con borrado suave (`facility_deleted`); conservar la sede que el registro ya tenía se acepta.
- "Usuario acotado" es cualquiera con al menos una fila `UserFacilityPermission`. Un admin sin filas escribe en todas las sedes. Crear sin sede está permitido.
- Compras y pérdidas (finanzas) ya pasan por `PermittedFacilityField`.
- Pendiente conocido: ver `hallazgos-abiertos-2026-09-30.md`, `supply_used` en health.

### Stock e inventario
- "Stock bajo" tiene un solo criterio: `<` estricto (`Supply.low_stock_q()`, `is_low_stock`). Un insumo justo en el mínimo cuenta como "ok".
- Borrar una vacuna, por REST o por push de `/sync/`, devuelve el stock del insumo de `supply_used`. El descuento por dosis de la categoría Vacuna lo hace el front (`useInsumos().adjust`) y el back no lo devuelve al borrar.
- Bulk-delete de insumos, lotes y animales: solo Admin, con un `log_action` por registro.
- Las importaciones no devuelven `str(e)`: usa la constante `IMPORT_ROW_ERROR` (`inventory/services.py`) y `logger.exception`.
- `PATCH /inventory/movements/{id}/` valida `reason` y `nota` juntos (`validate_movement_update`).

### Sync offline
- `POST /sync/`: `rejected[]` trae `record=None` para herramientas fuera del plan; un `quantity` absoluto de un cliente viejo (su `updated_at` es anterior al del servidor) no se aplica y el registro vuelve en `conflicts`.
- El descuento de stock sube `updated_at` pero no `version`.
- Front: los rechazos se guardan en la tabla Dexie `sync_rejections` (versión 2) y solo ofrecen "Descartar". Dexie versión 3 quitó `attempts` y `last_error` del outbox. Un pull completo (sin `last_sync`) borra las filas locales que el servidor ya no devuelve; corre una vez al día y al cambiar los permisos de sede del propio usuario.
- Cultivos no es offline-first (`sync/` no lo incluye).

### Trial, billing y licencias
- `Tenant.trial_ends_at` = fecha de alta + 14 días, tanto en registro sin licencia como en Google. El plan gatea por `Tenant.plan`; no existe un plan `trial`.
- Día 14 sin tarjeta: el tenant queda `active=True`, `billing_status="trial"`, en solo lectura por `TrialExpiredMiddleware`. `check_expired_trials` solo procesa tenants con tarjeta.
- `check_trial_notifications` corre a las 04:00 America/Bogota desde `CELERY_BEAT_SCHEDULE`.
- Con licencia activa (`has_active_license`) borrar la tarjeta no cambia el estado y un pago Wompi tardío no toca el tenant; se marca `[BILLING_DOUBLE_PAYMENT]` en el log.
- Usa `timezone.localdate()`, no `date.today()`.
- Front: las reglas de solo lectura y de "falta tarjeta" viven en `src/lib/trial.ts` (`isTrialReadOnly`, `trialNeedsCard`); el admin con prueba vencida ve `TrialBanner`, no un overlay.

### Guards y textos del front
- `ProtectedRoute` es un archivo propio (`components/layout/ProtectedRoute.tsx`) y envuelve a `PlanRoute` y `OperationRoute`. `/usuarios` usa `AdminRoute`.
- `/sedes`, `/suscripcion` y `/finanzas` no llevan guard de admin a propósito: el back permite lectura a todos los roles y las pantallas ya se ven en solo lectura para quien no es admin.
- El detalle de una notificación de herramienta responde 403 en plan Semilla; el front lo distingue por el estado 403 (`module_not_available` no viaja en el cuerpo).
- Toda la copia de la UI va en tuteo (tú), nunca voseo. En la landing no se usa em dash en texto de interfaz.

### Celery
- Una sola cola, `celery` (`CELERY_TASK_DEFAULT_QUEUE`). Si agregas otra, súmala al `-Q` de los tres compose en el mismo cambio; `tests/test_celery_queues.py` falla si algo va a una cola que ningún worker consume.
- Con `DatabaseScheduler` solo vale `expire_seconds` en las opciones de las entradas de beat (43200 = 12 h); `expires` se descarta en silencio.
- Detalles operativos: `operaciones-2026-09-30.md`.

## Antes de abrir un PR

1. Rama desde `dev` al día, un PR por tarea, base `dev`, no borrador.
2. Cuerpo en inglés con `## What`, `## Why`, `## Test plan` y `## Not verified`; marca `[x]` solo lo que corriste, con el comando y su resultado.
3. Si tocas dependencias, migraciones, modelos, endpoints, rutas, variables de entorno, comandos o CI: actualiza el `CLAUDE.md` del repo y `docs/API.md` o `docs/DEPLOYMENT.md`.
4. Nunca toques `.env`, secretos ni valores de `secrets.*`; nunca corras `deploy.sh` ni comandos destructivos de `ops/` contra una base que no sea local.
