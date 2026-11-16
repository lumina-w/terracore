# TerraCore - Data Model

> Última actualización: 2026-10-03
> Fuente: `backend/*/models.py` en `origin/dev` de terracore-back (`a51ef5e`), contrastada con el audit de producto del plan Semilla (2026-10-02, rama `stg`: back `64c2956`, front `14f4a59`, page `90e810f`). Donde este documento contradecía al audit, manda el audit. Los modelos de Django son la fuente de verdad del schema; este doc es la vista liviana.
> Reemplaza a `data-model-2026-09-26.md`.

## Convenciones

- Multitenant estricto: FK a `Tenant` en todo modelo operativo, filtrado por `request.tenant`.
- PK UUID (excepción: `ReferralCode`).
- `SyncFieldsMixin` (`core/mixins.py`): `updated_at`, `deleted_at`, `version`, soft-delete. Lo usan 10 modelos: Animal, Crop, Facility, LossRecord, Supplier, Purchase, VaccineRecord, Supply, Tool, ProductionBatch.
- Sync offline (`sync/services.py`) cubre los 10 modelos con `SyncFieldsMixin`, aplicados en este orden: facilities, animals, crops, supplies, tools, suppliers, production_batches, vaccine_records, purchases (con items) y losses. El comportamiento por plan (Semilla) está en `product-2026-10-03.md`, Offline-first. (La versión anterior decía que cubría solo 5; el audit de `stg` lo corrige.)
- Alcance por sede: FK opcional `facility` en los modelos operativos + `UserFacilityPermission`.

## Entidades

| App | Entidad | Propósito | Relaciones y reglas clave |
|---|---|---|---|
| core | `Tenant` | Empresa cliente | `plan` (valores en `context-2026-10-03.md`, Arquitectura; default semilla), `operation_type` (ganadera/agricola/mixta, default mixta), `billing_status` (trial/active/past_due/cancelled), `trial_ends_at`, `next_billing_date`, `referral_code`, `cancellation_requested_at`, `cancellation_effective_at` |
| core | `ReferralCode` | Código de referido | Independiente, PK autoincremental (no UUID); `Tenant.referral_code` (texto) lo referencia |
| core | `Company` | Datos legales (razón social, NIT) | FK a Tenant; único `(nit, tenant)` |
| accounts | `User` | Persona con login | FK a Tenant; `role` admin/operator/readonly (el valor por defecto del modelo es readonly; el JWT copia `role` y `tenant_id`); `trial_*`, `subscription_status` (segunda copia del estado de prueba que solo usan el comando de avisos y `/auth/users/me/`), `must_change_password`. **Sin campo `plan`** (eliminado, migración `0020_remove_user_plan`) |
| accounts | `PasswordResetToken`, `EmailConfirmationToken` | Tokens de reset y confirmación | FK a User |
| facilities | `Facility` | Sede física | `type` farm/room/pen/other; único `(tenant, name)` entre sedes vigentes (distingue mayúsculas); tope por plan y su conteo: ver `product-2026-10-03.md`, Notas de Sedes |
| facilities | `UserFacilityPermission` | Acceso de un usuario a una sede | único `(user, facility)`; campo `role` reservado sin uso (decisión del 2026-07-26: acceso por sede, no rol por sede) |
| animals | `Animal` | Ganado individual | único `(tenant, code)`; FK opcional `facility`; `location` texto libre convive; índice `(tenant, -created_at)` |
| crops | `Crop` | Cultivo | `type` platano/cacao/maiz/cafe/otro; `status` activo/cosechado/perdido/otro; `area_hectares`, `planting_date`; FK opcional `facility`; único `(tenant, code)`; índice `(tenant, -created_at)` |
| inventory | `Supply` | Insumo con stock | FK a Tenant; `quantity` es de solo escritura al crear (vía `create_supply()`, deja un movimiento "Inventario inicial"); después el stock solo cambia por `StockMovement` (también para el insumo que consume un lote o una vacuna; ver `context-2026-10-03.md`, Arquitectura) |
| inventory | `StockMovement` | Entrada/salida de insumo | FK a Supply; índices `(tenant, -created_at)`, `(supply, -created_at)`; quién puede editar o revertir un movimiento y la ventana (`MOVEMENT_EDIT_WINDOW`): ver `product-2026-10-03.md`, Roles |
| inventory | `Tool` | Equipo | FK a Tenant |
| production | `ProductionBatch` | Lote de producción | 11 `product_type`; FK opcional `facility`; FK opcional `crop` (SET_NULL); único `(tenant, batch_code)`; índice `(tenant, -date)` |
| health | `VaccineRecord` | Registro de vacunación (subsistema activo) | índices `(tenant, -applied_at)`, `(tenant, expires_at)`; `quantity_used` (decimal, nullable, migración `0010`) registra cuánto insumo se descontó al crear el registro, sin conexión con `LoteCost.health_cost` |
| health | `Vacuna`, `RegistroVacunacion`, `DosisVacunacion` | Subsistema viejo | Modelos y ViewSets presentes, **sin ruta en `api_router.py`**; eliminación pendiente (TODO #55, ver `roadmap-2026-10-03.md`). Los trabajos programados `vacuna_hoy` y `vacuna_vencida` leen `DosisVacunacion` (sin forma de crear filas): ver `context-2026-10-03.md`, Tareas programadas |
| finance | `FinancialStatement` | P&L por período (snapshot) | único `(tenant, period_start, period_end, period_type)`; `plan_level`. Cuándo se escribe: ver `product-2026-10-03.md`, Finanzas en Semilla (un GET escribe); `is_closed` nunca se pone en verdadero (audit) |
| finance | `LoteCost` | Costo y margen por lote | 1:1 con ProductionBatch; `labor_cost`, `health_cost` en 0 (`finance/services.py` devuelve `_ZERO` para ambos; el plan para resolverlos está en `roadmap-2026-10-03.md`, Later) |
| finance | `LossRecord` | Pérdidas | FK a Tenant, opcional Animal/ProductionBatch/Supply |
| finance | `Supplier` | Proveedor | único `(tenant, name)` |
| finance | `Purchase`, `PurchaseItem` | Compra y líneas | FK a Supplier |
| billing | `LicenseCode` | Código de activación de plan | `code` único, `plan`, `used_by` |
| billing | `PaymentMethod` | Token Wompi | 1:1 con Tenant; `last_four`, `card_brand` |
| billing | `Payment` | Cobro | `wompi_reference` único; `status`; `period_start`/`period_end` |
| exports | `ExportRequest` | Solicitud de exportación CSV con aprobación | `module`, `row_count`, `status`, `approved_at` |
| notifications | `Notification` | Notificación automática (cantidad de tipos: ver `product-2026-10-03.md`, Notas; algunos nunca se emiten: `csv_import_approved`, `csv_import_rejected`, `welcome`) | FK a Tenant y User. Retención: ver `context-2026-10-03.md`, Tareas programadas |

## Almacenamiento fuera del backend

La landing (`terracore-page`) guarda sus leads en una base propia, sin relación con el multitenant del back de TerraCore.

**Cambio de esquema (#111, 2026-09-24):** la tabla dejó de ser exclusiva de `terracore-page`. Ahora es una tabla compartida del Supabase de producción de lumina-w, usada también por `okroot-page` y `luminaw-page`; el DDL (`supabase/leads.sql`) es byte-idéntico en los tres repos.

| Almacén | Tabla | Campos | Reglas |
|---|---|---|---|
| Supabase (Postgres, proyecto compartido lumina-w) | `public.leads` (antes `public.terracore_leads`) | `id` (uuid), `created_at` (timestamptz), `product` (`terracore`/`okroot`/`luminaw`, fijado por el servidor), `name`, `email`, `phone`, `company`, `region`, `operation_size` (`small`/`medium`/`large`), `source` (derivado del Referer), `locale` (null por ahora), `consent_at` (fijado por el servidor), `user_agent` (opcional) | Único `(product, email)`: un repetido responde `200 {ok:true, duplicate:true}` sin fila nueva (antes 502). RLS activo, sin políticas, y con `revoke all ... from anon, authenticated` explícito. Ya no se guarda `ip`. Campos en inglés (antes español); ya no existe `tipo_consulta` |

Cambios de comportamiento en `api/lead.ts` (Vercel Function, sin dependencias npm):
- Variables y respuestas por entorno (solo Production almacena; stg ya no tiene proyecto Supabase propio): ver `operations-2026-10-03.md`, Landing.
- Rechaza la petición si `consent !== true` (antes no exigía consentimiento explícito).
- El aviso por correo pasó de Resend a **Brevo** (endpoint `https://api.brevo.com/v3/smtp/email`, #101; variables en `operations-2026-10-03.md`, Landing); sigue siendo best-effort y no se persiste. `CONTACT_FROM` ahora se parsea a `{name, email}` para el formato de Brevo.

## Observaciones

- Datos de trial/suscripción viven en dos niveles: `Tenant` (`billing_status`, `trial_ends_at`) y `User` (`trial_*`, `subscription_status`). El plan ya se consolidó en `Tenant`; el resto no.
- `FinancialStatement` y `LoteCost` no usan soft-delete (snapshots regenerables). Qué filas excluye el P&L: ver `context-2026-10-03.md`, Arquitectura.
- `FinancialStatement.plan_level`: los campos que expone `statements/` dependen ahora del menor entre el `plan_level` guardado en la fila y el plan actual del tenant (antes solo del plan actual), así una fila generada en Semilla no muestra columnas de un plan superior en $0 tras un upgrade (#198).
- Cancelación programada: `POST/DELETE /api/v1/billing/cancel/` con `IsAdminRole` (admin del tenant); la tarea `apply_scheduled_cancellations` (ver `context-2026-10-03.md`) aplica el corte.

---
*Sincronizado: 2026-10-03 | Contrastado con el audit de producto del 2026-10-02 (rama `stg`): terracore-back `64c2956`, terracore-front `14f4a59`, terracore-page `90e810f`. Última base `dev` del sync de modelos: back `a51ef5e`, page `a5e37fe`*
