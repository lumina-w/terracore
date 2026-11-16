# Operaciones y deploy de TerraCore

Resumen operativo para quien despliega o mantiene TerraCore. La referencia completa y los comandos están en `terracore-back/docs/DEPLOYMENT.md`; aquí va el estado conocido al 2026-09-30, lo que está roto o pendiente y qué verificar en el VPS. Documento escrito a mano, no lo toca el sync diario.

## Estado declarado al 2026-09-30

- Producción: `https://terracoreapp.co`, VPS Hostinger KVM (IP `77.37.49.224`), Docker Compose (`db`, `web`, `nginx`, `scheduler`, `redis`, `celery`, `celery-beat`, `front`).
- Según la fundadora, **no hay usuarios reales en producción** y se arranca desde cero. Eso baja el riesgo de varias cosas de este documento (cola de Celery con mensajes viejos, tenants dañados por comportamiento anterior, avisos de prueba vencida a usuarios antiguos), pero no elimina la necesidad de probar el camino completo de deploy, rollback y restauración antes de recibir el primer cliente.
- "Desde cero" no está definido en ningún documento. Vaciar la base o los volúmenes de producción es irreversible y no forma parte de ningún procedimiento escrito: hay que acordarlo explícitamente antes de hacerlo.
- El VPS es compartido con otros proyectos de la organización. Cualquier cambio de deploy de TerraCore debe limitarse a sus propios contenedores, volúmenes, redes, puertos, sitios de nginx, certificados y cron. Nada de tocar la configuración global del daemon de Docker, el firewall ni recursos de otros proyectos.

## Cómo llega el código a cada entorno

- **stg**: un push a `stg` dispara `cd-staging.yml`. Corre el gate de `pytest` y luego, por SSH, `deploy-stg.sh` desde la ruta de la variable de GitHub Actions `TERRACORE_STG_REPO_PATH`. El front publica su imagen (`stg-<sha>`) en GHCR y manda un `repository_dispatch` `front-image-updated` al back; `deploy-on-dispatch.yml` lo consume en un runner self-hosted en el propio VPS.
- **main (producción)**: un push a `main` dispara `cd-production.yml` (gate de `pytest`, luego SSH y `deploy.sh` desde `TERRACORE_REPO_PATH`); el front publica `main-<sha>` y despacha igual. **Cada merge `stg -> main` es un deploy a producción.**
- `deploy.sh` construye antes de tirar el stack viejo, etiqueta la imagen anterior para rollback, hace un dump de la base antes de migrar, corre `manage.py migrate --no-input` y verifica `/api/v1/health/` al final.
- El runner self-hosted `terracore-vps` (usuario de sistema `gh-runner`, grupo `docker`, equivale a root sobre el VPS) va solo en el job `deploy` de `deploy-on-dispatch.yml`. Nunca lo pongas en jobs que corren sobre `pull_request`.
- Rollback: `rollback-main-2026-09-26.md`.

## Lo que está roto o pendiente

- **Deploy a stg roto (visto el 2026-09-29).** `CD Staging` del back falla en 2 segundos con `cd: /home/deploy/terracore-stg: No such file or directory`: la variable `TERRACORE_STG_REPO_PATH` apunta a una ruta que no existe (o el stack de stg se movió). El deploy por dispatch del front a stg también falló (run 36647262488). El último deploy exitoso de stg del back fue el 2026-09-27.
  - La variable se cambia en GitHub (Settings, Secrets and variables, Actions, Variables), no en el VPS. Primero hay que averiguar dónde vive de verdad el stack de stg.
- **ACL de `gh-runner` sobre producción sin aplicar.** `DEPLOYMENT.md` marca como pendiente el ACL `rwx` sobre `/home/deploy/terracore-back/backend`. Sin él, un dispatch con `environment: main` falla en el `sed -i` del `.env`.
- **`.env.stg` con permisos `664`** y secretos dentro. Debería ser `640` con ACL de lectura solo para `gh-runner`.
- **Deploy a producción sin historial reciente exitoso.** El último `CD Production` del back con resultado registrado (2026-09-25) falló. Los deploys disparados por el merge del 2026-09-30 (back run 36673346893, front run 36673410070) estaban en curso al escribir esto; su resultado no está verificado aquí.
- **Migraciones nuevas sin ensayo en stg.** `finance` 0005 (`supplier_tenant_name_live_uniq`) y `facilities` 0004 (`facility_tenant_name_live_uniq`) reemplazan `unique_together` por restricciones parciales (`deleted_at IS NULL`). Son más laxas, así que aplicarlas es seguro sobre datos existentes; la reversa puede fallar si hay un registro activo y otro borrado con el mismo nombre en el mismo tenant (el SQL de detección está en back #222). Nunca corrieron en stg porque el deploy falló, así que su primera ejecución real es en producción.
- **`deploy-stg.sh` solo reconstruye y recrea `web` y `nginx`** (hallazgo de la ronda 6, `deploy-stg.sh` líneas ~80-91). En stg, `celery`, `celery-beat` y `scheduler` pueden seguir con la imagen del primer deploy: el `-Q` nuevo y la caducidad de beat no llegan hasta que un `up -d` los recree. `deploy.sh` de producción sí recrea `web`, `scheduler`, `celery` y `celery-beat` en cada deploy.
- **Sin señal de salud verificada de stg** desde el entorno de Claude: el proxy de salida rechaza el `CONNECT` a `stg.terracoreapp.co`.

## Celery

- Una sola cola, `celery` (`CELERY_TASK_DEFAULT_QUEUE`). Antes el worker consumía `-Q default` y nada publicaba ahí, de modo que los cobros mensuales, el fin de prueba y las cancelaciones programadas se encolaban y nunca corrían.
- Workers: local `-Q celery`; prod y stg `-Q celery,default` durante la transición. Retira `default` solo cuando `LLEN default` sea 0 y ninguna fila `PeriodicTask` nombre `default`.
- Las entradas de beat llevan `expire_seconds` de 43200 (12 h): a lo sumo una copia viva de cada tarea diaria. Solo cubre lo que beat publique después del reinicio con ese cambio; lo acumulado antes no caduca.
- Con usuarios reales, vaciar la lista `celery` una vez antes de arrancar el worker nuevo es una decisión de la fundadora: un cobro rechazado deja `next_billing_date` vencida y cada copia extra de `charge_single_tenant` vuelve a cobrar la tarjeta. Sin usuarios ni tarjetas hoy no aplica, pero sí aplica desde el primer cliente. La idempotencia diaria de `charge_single_tenant` sigue pendiente (ver `hallazgos-abiertos-2026-09-30.md`).
- Consultas de solo lectura para revisar un stack en marcha: sección "Celery queues" de `DEPLOYMENT.md`.

## Logs

- Web, scheduler, celery y celery-beat rotan en `json-file` (10 MB por 5 archivos) en prod y stg. `db`, `nginx`, `redis` y `front` no rotan; el access log de nginx es el que más crece.
- Los logs de contenedores se pierden al recrearlos en cada deploy. Las opciones para persistirlos están documentadas en `DEPLOYMENT.md` y ninguna está implementada.
- Formato: stdout con fecha, nivel y logger; `django.request` a nivel ERROR. Un doble pago con licencia activa se marca `[BILLING_DOUBLE_PAYMENT]`.
- No hay servicio de errores ni de disponibilidad externo en las dependencias del back (sin Sentry en `requirements`) ni documentado en `DEPLOYMENT.md`.

## Backups

- Cron a las 02:00 (`ops/install-cron.sh`, idempotente) corre `ops/backup-all.sh`: `pg_dump` y tar del volumen de media en `/opt/backups/{postgres,media}/{daily,weekly}/`, 7 diarios y 4 semanales, log en `/var/log/terracore-backup.log`.
- Los respaldos viven solo en el disco del VPS. La copia externa con `rclone` está implementada y apagada (`BACKUP_OFFSITE_ENABLED`).
- No hay registro en la documentación de una prueba de restauración. Restaurar (`ops/restore-pg.sh`) solo contra una base local o desechable, nunca contra producción.

## Qué verificar en el VPS (solo lectura primero)

1. Dónde viven de verdad los stacks de prod y stg, y qué variables de GitHub Actions deben apuntar ahí (`TERRACORE_REPO_PATH`, `TERRACORE_STG_REPO_PATH`).
2. Dueño, permisos y ACL de `/home/deploy` y de cada `backend/` para `gh-runner`; permisos de `.env` y `.env.stg`.
3. Contenedores de TerraCore arriba, su uptime frente al último deploy, y que `FRONT_IMAGE_TAG` y `FRONT_IMAGE_TAG_STG` resuelvan en GHCR.
4. Runner `terracore-vps` en línea.
5. Migraciones aplicadas en la base de producción (esperado tras el deploy de hoy: `finance` 0005 y `facilities` 0004).
6. `LLEN celery`, `LLEN default`, colas del worker y filas `PeriodicTask`.
7. Cron de backups instalado, último backup, offsite apagado o no.
8. `/api/v1/health/` de producción y vencimiento del certificado de `terracoreapp.co`.
9. Disco, memoria y tamaño de los logs de Docker de TerraCore.

## Antes de recibir el primer cliente (decisiones abiertas)

- Una prueba completa en producción o stg: registro, confirmación de correo, inicio de prueba, sincronización offline, cambio de plan y un pago de bajo valor con Wompi real.
- Credenciales de Wompi de producción y el webhook: en el front solo `pub_test_*` en local; las llaves de producción viven como secrets del CD.
- Correo transaccional del back: hoy es SMTP de Gmail (recuperación de contraseña, confirmación de correo, avisos de prueba). La landing usa Brevo. Conviene definir un solo proveedor y configurar SPF, DKIM y DMARC del dominio.
- Respaldos externos y una restauración probada.
- Monitoreo y alertas: hoy no hay.
- Acceso a `/lw-console/` y `/console/`: solo por túnel SSH; hay que crear el primer superusuario si la base se recrea.
- El VPS es un punto único de falla y comparte máquina con otros proyectos.
- Textos legales pendientes de redacción: retención de 90 días y la frase de respaldos en Privacidad 8.1.

## Landing (`terracore-page`)

El formulario `#demo` posta a `/api/lead` (función de Vercel) y guarda en `public.leads` de Supabase.

- Vercel, solo Production: `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` (marcar Sensitive). Sin ellas responde 500 `server_misconfigured` y no guarda nada. En Preview y local responde 503 `storage_disabled` a propósito.
- Vercel, Production (opcionales): `BREVO_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` (remitente verificado en Brevo). Si falta alguna se omite el correo y el lead se guarda igual.
- Vercel, Production y Preview (opcionales): `PUBLIC_GA_ID`, `MAIN_CTA_URL`, `CONTACT_WHATSAPP`, `PUBLIC_SITE_URL`.
- Supabase: ejecutar una vez `supabase/leads.sql` en el editor SQL (idempotente, sin herramienta de migración). Debe quedar `public.leads` con RLS activo, sin políticas y sin permisos para `anon` ni `authenticated`, y con `unique (product, email)`.
- Comprobar que `service_role` tiene `insert` sobre `public.leads` y hacer un envío de prueba desde producción con un correo propio, borrando la fila después.
- Pendiente de verificar: que una clave nueva `sb_secret_...` se acepte también como `Authorization: Bearer`.
