# TerraCore - Data Model

> Última actualización: 2026-11-13
> Fuente: `backend/*/models.py` en `origin/dev` de terracore-back (`a51ef5e`), contrastada con el audit de producto del plan Semilla (2026-10-02, rama `stg`: back `64c2956`, front `14f4a59`, page `90e810f`). Donde este documento contradecía al audit, manda el audit. Los modelos de Django son la fuente de verdad del schema; este doc es la vista liviana.
> Reemplaza a `data-model-2026-10-03.md`.
> Actualización manual del 2026-10-04 con lo integrado en `dev` de back y front el 2026-10-03 y 2026-10-04 (pendiente de promoción a `stg` y `main`): tipo de cultivo Hortalizas, sede obligatoria al crear y preferencias de WhatsApp. El snapshot de la fuente (`a51ef5e`) es el del último sync y no se recalculó.
> Actualización manual del 2026-10-09 con lo integrado en `dev` del back del 2026-10-06 al 2026-10-09 (#267, #269, #270, #272; pendiente de promoción a `stg` y `main`): `Tenant.name_is_provisional`, salida de animales, costos de cultivo, `StockMovement.unit_cost`, `VaccineRecord.next_dose_applied`, columnas del P&L y cantidades con 3 decimales. Verificado contra los modelos y las migraciones del back. Las migraciones nuevas están en "Migraciones nuevas por app".
> Actualización manual del 2026-11-12 con lo integrado en `dev` del back el 2026-11-12 (#281, #282; pendiente de promoción a `stg` y `main`): `User.facility_access_restricted`, `PaymentMethod.wompi_payment_source_id` y sus tres migraciones. Sin nuevo snapshot de la fuente.
> Actualización manual del 2026-11-13 con lo integrado en `dev` del back el 2026-11-13 (#283; pendiente de promoción a `stg` y `main`): `VaccineRecord.dose_supply` y `dose_quantity_used`, `FinancialStatement.facility`, `User.session_version`, `User.terms_accepted_at` y `terms_versions`, y sus cuatro migraciones; el subsistema viejo de vacunación queda solo como modelos y tablas. Verificado contra los modelos y las migraciones del back. Sin nuevo snapshot de la fuente.

## Convenciones

- Multitenant estricto: FK a `Tenant` en todo modelo operativo, filtrado por `request.tenant`.
- PK UUID (excepción: `ReferralCode`).
- `SyncFieldsMixin` (`core/mixins.py`): `updated_at`, `deleted_at`, `version`, soft-delete. Lo usan 10 modelos: Animal, Crop, Facility, LossRecord, Supplier, Purchase, VaccineRecord, Supply, Tool, ProductionBatch.
- Sync offline (`sync/services.py`) cubre los 10 modelos con `SyncFieldsMixin`, aplicados en este orden: facilities, animals, crops, supplies, tools, suppliers, production_batches, vaccine_records, purchases (con items) y losses. El comportamiento por plan (Semilla) está en `product-2026-10-04.md`, Offline-first. (La versión anterior decía que cubría solo 5; el audit de `stg` lo corrige.)
- Alcance por sede: FK `facility` en los modelos operativos + `UserFacilityPermission`. La columna sigue siendo nullable (los registros anteriores sin sede se leen y editan sin mandarla, sin migración), pero en `dev` la API la exige al **crear** animales, cultivos, lotes, insumos, herramientas, compras y pérdidas, por REST, importación y push de `/sync/` (`PermittedFacilityField`, 400 `facility_required`), y rechaza quitarle la sede a un registro que ya la tiene. Vacunas (sede del animal) y proveedores (sin sede) quedan fuera. Comportamiento en `product-2026-10-04.md`, "Sede obligatoria".

## Entidades

| App | Entidad | Propósito | Relaciones y reglas clave |
|---|---|---|---|
| core | `Tenant` | Empresa cliente | `plan` (valores en `context-2026-10-04.md`, Arquitectura; default semilla), `operation_type` (ganadera/agricola/mixta, default mixta), `billing_status` (trial/active/past_due/cancelled), `trial_ends_at`, `next_billing_date`, `referral_code`, `cancellation_requested_at`, `cancellation_effective_at`, `name_is_provisional` (en `dev`: verdadero mientras `name` es el "Mi finca" provisional de una cuenta creada con Google; se apaga al guardar un nombre real) |
| core | `ReferralCode` | Código de referido | Independiente, PK autoincremental (no UUID); `Tenant.referral_code` (texto) lo referencia |
| core | `Company` | Datos legales (razón social, NIT) | FK a Tenant; único `(nit, tenant)` |
| accounts | `User` | Persona con login | FK a Tenant; `role` admin/operator/readonly (el valor por defecto del modelo es readonly; el JWT copia `role` y `tenant_id`); `trial_*`, `subscription_status` (segunda copia del estado de prueba que solo usan el comando de avisos y `/auth/users/me/`), `must_change_password`; `facility_access_restricted` (en `dev`: se enciende con el primer acceso por sede y no se apaga al retirar accesos; regla en `product-2026-10-04.md`, Notas de Sedes); `session_version` (en `dev`, back #283: entero, `0` al crear, sube en uno con cada cambio o restablecimiento de contraseña; regla en `context-2026-10-04.md`, Arquitectura); `terms_accepted_at` (fecha y hora, nullable) y `terms_versions` (JSON, `{}` por defecto) (en `dev`, back #283: la constancia de la aceptación de los Términos y la Política de privacidad; regla en `product-2026-10-04.md`, Cuenta, sesión y acceso). **Sin campo `plan`** (eliminado, migración `0020_remove_user_plan`). `last_login` (campo de Django) alimenta "Último acceso" y lo escribe `touch_last_login` con tope de 15 minutos (ver `context-2026-10-04.md`, Arquitectura). Que una cuenta tenga contraseña usable no es una columna: se deriva de `password` (`has_usable_password` en `/auth/users/me/`) |
| accounts | `PasswordResetToken`, `EmailConfirmationToken` | Tokens de reset y confirmación | FK a User |
| facilities | `Facility` | Sede física | `type` farm/room/pen/other; único `(tenant, name)` entre sedes vigentes (distingue mayúsculas); tope por plan y su conteo: ver `product-2026-10-04.md`, Notas de Sedes |
| facilities | `UserFacilityPermission` | Acceso de un usuario a una sede | único `(user, facility)`; campo `role` reservado sin uso (decisión del 2026-07-26: acceso por sede, no rol por sede) |
| animals | `Animal` | Ganado individual | único `(tenant, code)`; FK `facility` (nullable, obligatoria al crear en `dev`); `location` texto libre convive; índice `(tenant, -created_at)`. En `dev`: `acquired_at` (fecha de adquisición; el mes en que `purchase_price` cuenta como gasto), `exit_reason` (venta/muerte/otro), `sale_value` (DecimalField 12,2) y `exited_at`; los tres de salida son nulos mientras el animal sigue en el hato. `acquired_at` y `purchase_price` son obligatorios al crear (columnas nullable) |
| crops | `Crop` | Cultivo | `type` platano/cacao/maiz/cafe/otro y, en `dev`, Hortalizas (prefijo de código `HOR`; el valor exacto está en la migración del back); `status` activo/cosechado/perdido/otro; `area_hectares`, `planting_date`; FK `facility` (nullable, obligatoria al crear en `dev`); único `(tenant, code)`; índice `(tenant, -created_at)`. En `dev`: `planting_cost` y `maintenance_cost` (DecimalField 12,2, nullable, obligatorios al crear) |
| inventory | `Supply` | Insumo con stock | FK a Tenant; `quantity` es de solo escritura al crear (vía `create_supply()`, deja un movimiento "Inventario inicial"); `quantity` y `min_quantity` son DecimalField(12,3) en `dev`; después el stock solo cambia por `StockMovement` (también para el insumo que consume un lote o una vacuna; ver `context-2026-10-04.md`, Arquitectura) |
| inventory | `StockMovement` | Entrada/salida de insumo | FK a Supply; `cantidad`, `cantidad_anterior` y `cantidad_nueva` DecimalField(12,3); en `dev`, `unit_cost` (costo por unidad pagado en el movimiento, 12,2, nullable: solo lo llevan los movimientos que son un gasto, como una entrada; los consumos de lote y vacuna quedan en nulo); índices `(tenant, -created_at)`, `(supply, -created_at)`; quién puede editar o revertir un movimiento y la ventana (`MOVEMENT_EDIT_WINDOW`): ver `product-2026-10-04.md`, Roles |
| inventory | `Tool` | Equipo | FK a Tenant |
| production | `ProductionBatch` | Lote de producción | 11 `product_type`; `quantity` DecimalField(12,3) en `dev`; FK `facility` (nullable, obligatoria al crear en `dev`); FK opcional `crop` (SET_NULL); único `(tenant, batch_code)`; índice `(tenant, -date)` |
| health | `VaccineRecord` | Registro de vacunación (subsistema activo) | índices `(tenant, -applied_at)`, `(tenant, expires_at)`; `quantity_used` (decimal, nullable, migración `0010`) registra cuánto insumo se descontó al crear el registro, sin conexión con `LoteCost.health_cost`. En `dev`: `applied_at` es la dosis ya aplicada (nunca futura) y `expires_at` (nombre histórico) es la fecha de la próxima dosis, con su estado `next_dose_applied` (bool, default falso); `is_expired` = no aplicada y fecha anterior a hoy, `is_due_soon` = no aplicada y de hoy a 30 días, y `result` ya no decide. `quantity_used` es 12,3 y `dose` 7,3. En `dev` (back #283): `dose_supply` (FK nullable a `Supply`, `SET_NULL`) y `dose_quantity_used` (12,3, nullable) guardan de qué insumo de categoría Vacuna descontó el servidor la dosis al crear el registro y cuánto; son de solo lectura para el cliente, valen `null` cuando no se descontó nada (también en los registros anteriores) y son lo que el borrado devuelve |
| health | `Vacuna`, `RegistroVacunacion`, `DosisVacunacion` | Subsistema viejo | Modelos y ViewSets presentes, **sin ruta en `api_router.py`**; los trabajos programados `vacuna_hoy` y `vacuna_vencida` leen `DosisVacunacion` (sin forma de crear filas). En `dev` (back #283): solo quedan los tres modelos, sus tablas y sus migraciones; ningún código los lee ni los escribe y los dos trabajos leen `VaccineRecord` (ver `context-2026-10-04.md`, Tareas programadas). Eliminar modelos y tablas sigue pendiente (TODO #55, ver `roadmap-2026-10-19.md`) |
| finance | `FinancialStatement` | P&L por período (snapshot) | único `(tenant, period_start, period_end, period_type)`; `plan_level`; en `dev` suma `animal_expenses`, `crop_expenses` y `animal_sales` (migración `0006`). En `dev` (back #283, migración `0008`): `facility` (FK nullable a `Facility`, `PROTECT`) dice de quién es la fila, `null` el consolidado de la empresa (lo que son todas las filas anteriores) y una sede el P&L de esa sede; la unicidad pasa a dos restricciones parciales, una por período entre las filas consolidadas y otra por sede y período. Cuándo se escribe: ver `product-2026-10-04.md`, Finanzas en Semilla (un GET escribe); `is_closed` nunca se pone en verdadero (audit) |
| finance | `LoteCost` | Costo y margen por lote | 1:1 con ProductionBatch; `labor_cost`, `health_cost` en 0 (`finance/services.py` devuelve `_ZERO` para ambos; el plan para resolverlos está en `roadmap-2026-10-19.md`, Later) |
| finance | `LossRecord` | Pérdidas | FK a Tenant, opcional Animal/ProductionBatch/Supply; `quantity` 12,3 en `dev` |
| finance | `Supplier` | Proveedor | único `(tenant, name)` |
| finance | `Purchase`, `PurchaseItem` | Compra y líneas | FK a Supplier; `PurchaseItem.quantity` 12,3 en `dev` |
| billing | `LicenseCode` | Código de activación de plan | `code` único, `plan`, `used_by` |
| billing | `PaymentMethod` | Tarjeta guardada | 1:1 con Tenant; `last_four`, `card_brand`; `wompi_payment_source_id` (en `dev`: la fuente de pago de Wompi con la que se cobra; una fila anterior sin ella no se cobra y la app pide ingresar la tarjeta de nuevo); `wompi_token` queda como registro del token usado al guardar y no se vuelve a enviar |
| billing | `Payment` | Cobro | `wompi_reference` único; `status`; `period_start`/`period_end` |
| exports | `ExportRequest` | Solicitud de exportación CSV con aprobación | `module`, `row_count`, `status`, `approved_at` |
| notifications | `NotificationPreference` (en `dev`) | Preferencias de WhatsApp de una persona | Activación explícita, apagada por defecto, por categoría y ligada al teléfono autorizado (formato `+<indicativo> <número>`; el servidor se niega a activarla sin un teléfono válido). Se lee y escribe en `/api/v1/notifications/preferences/`. Campos exactos: modelo en `backend/notifications/models.py` |
| notifications | `Notification` | Notificación automática (cantidad de tipos: ver `product-2026-10-04.md`, Notas; algunos nunca se emiten: `csv_import_approved`, `csv_import_rejected`, `welcome` y, en `dev` desde back #283, `dosis_completada`, que emitía el subsistema viejo de vacunación) | FK a Tenant y User. Retención: ver `context-2026-10-04.md`, Tareas programadas |

## Migraciones nuevas por app (sin aplicar en `main`)

Las del 2026-10-06 al 2026-10-09 están en la rama `stg` del back desde el 2026-10-10 (#273) y no en `main`; las del 2026-11-12 y las del 2026-11-13, al final de la tabla, solo están en `dev`. Todas en `terracore-back/backend/<app>/migrations/`. Hay que aplicarlas en `stg` y en producción al promover (`deploy-stg.sh` y `deploy.sh` corren `migrate`); incluyen un ensanchado de decimales y dos rellenos de datos.

| App | Migración | Qué hace |
|---|---|---|
| animals | `0012_animal_acquisition_and_exit_fields` | Añade `acquired_at`, `exit_reason`, `exited_at` y `sale_value` |
| core | `0013_tenant_name_is_provisional` | Añade `Tenant.name_is_provisional`. **Relleno:** marca como provisionales los tenants cuyo nombre sigue siendo "Mi finca", con la misma razón social en `Company` y un admin con contraseña inutilizable; un usuario de Google que ya fijó una contraseña sin cambiar el nombre queda sin marcar. Reversa sin efecto |
| crops | `0003_crop_planting_and_maintenance_cost` | Añade `planting_cost` y `maintenance_cost` |
| finance | `0006_statement_animal_crop_expenses` | Añade `animal_expenses`, `animal_sales` y `crop_expenses` a `FinancialStatement` |
| finance | `0007_quantities_three_decimals` | `LossRecord.quantity` y `PurchaseItem.quantity` a 12,3 |
| health | `0011_quantities_three_decimals` | `quantity_used` a 12,3 |
| health | `0012_vaccinerecord_next_dose_applied` | Añade `next_dose_applied`. **Relleno (confirmado por la dueña):** pone `true` en los registros con `result = exitoso` y `expires_at` anterior a hoy. Reversible: deshacerla elimina la columna con su dato |
| health | `0013_vaccinerecord_dose_three_decimals` | `dose` a 7,3 |
| inventory | `0013_stockmovement_unit_cost` | Añade `StockMovement.unit_cost` |
| inventory | `0014_quantities_three_decimals` | `cantidad*` de movimientos y `quantity`/`min_quantity` de insumos a 12,3 |
| production | `0010_quantities_three_decimals` | `ProductionBatch.quantity` a 12,3 |
| accounts | `0023_user_facility_access_restricted` (2026-11-12) | Añade `User.facility_access_restricted` (default `false`) |
| facilities | `0005_mark_restricted_users` (2026-11-12) | **Relleno:** marca `facility_access_restricted` en los usuarios que ya tienen algún acceso por sede. Deshacerla no cambia datos |
| billing | `0004_add_payment_source_to_payment_method` (2026-11-12) | Añade `PaymentMethod.wompi_payment_source_id` (nullable) |
| health | `0014_vaccinerecord_dose_supply_discount` (2026-11-13) | Añade `VaccineRecord.dose_supply` y `dose_quantity_used` (nullable). Sin relleno: los registros anteriores quedan en `null` |
| finance | `0008_statement_facility` (2026-11-13) | Añade `FinancialStatement.facility` (nullable, sin relleno: toda fila existente sigue siendo consolidada) y reemplaza la unicidad por período por las dos restricciones parciales. La reversa falla si ya hay filas por sede: antes hay que borrarlas (`DELETE FROM financial_statements WHERE facility_id IS NOT NULL`; son derivadas y se regeneran al listar) |
| accounts | `0024_user_session_version` (2026-11-13) | Añade `User.session_version` (entero, default `0`) |
| accounts | `0025_user_terms_acceptance` (2026-11-13) | Añade `User.terms_accepted_at` (nullable) y `User.terms_versions` (JSON, default `{}`). Sin relleno: una cuenta anterior queda sin constancia y la app se la pide al entrar |

Ninguna migración exige datos nuevos en filas anteriores: las columnas añadidas son nullable o tienen default, y las reglas de obligatoriedad solo rigen al crear.

## Almacenamiento fuera del backend

La landing (`terracore-page`) guarda sus leads en una base propia, sin relación con el multitenant del back de TerraCore.

**Cambio de esquema (#111, 2026-09-24):** la tabla dejó de ser exclusiva de `terracore-page`. Ahora es una tabla compartida del Supabase de producción de lumina-w, usada también por `okroot-page` y `luminaw-page`; el DDL (`supabase/leads.sql`) es byte-idéntico en los tres repos.

| Almacén | Tabla | Campos | Reglas |
|---|---|---|---|
| Supabase (Postgres, proyecto compartido lumina-w) | `public.leads` (antes `public.terracore_leads`) | `id` (uuid), `created_at` (timestamptz), `product` (`terracore`/`okroot`/`luminaw`, fijado por el servidor), `name`, `email`, `phone`, `company`, `region`, `operation_size` (`small`/`medium`/`large`), `source` (derivado del Referer), `locale` (null por ahora), `consent_at` (fijado por el servidor), `user_agent` (opcional) | Único `(product, email)`: un repetido responde `200 {ok:true, duplicate:true}` sin fila nueva (antes 502). RLS activo, sin políticas, y con `revoke all ... from anon, authenticated` explícito. Ya no se guarda `ip`. Campos en inglés (antes español); ya no existe `tipo_consulta` |

Cambios de comportamiento en `api/lead.ts` (Vercel Function, sin dependencias npm):
- Variables y respuestas por entorno (solo Production almacena; stg ya no tiene proyecto Supabase propio): ver `operations-2026-10-04.md`, Landing.
- Rechaza la petición si `consent !== true` (antes no exigía consentimiento explícito).
- El aviso por correo pasó de Resend a **Brevo** (endpoint `https://api.brevo.com/v3/smtp/email`, #101; variables en `operations-2026-10-04.md`, Landing); sigue siendo best-effort y no se persiste. `CONTACT_FROM` ahora se parsea a `{name, email}` para el formato de Brevo.

## Observaciones

- Datos de trial/suscripción viven en dos niveles: `Tenant` (`billing_status`, `trial_ends_at`) y `User` (`trial_*`, `subscription_status`). El plan ya se consolidó en `Tenant`; el resto no.
- `FinancialStatement` y `LoteCost` no usan soft-delete (snapshots regenerables). Qué filas excluye el P&L: ver `context-2026-10-04.md`, Arquitectura.
- `FinancialStatement.plan_level`: los campos que expone `statements/` dependen ahora del menor entre el `plan_level` guardado en la fila y el plan actual del tenant (antes solo del plan actual), así una fila generada en Semilla no muestra columnas de un plan superior en $0 tras un upgrade (#198).
- Cancelación programada: `POST/DELETE /api/v1/billing/cancel/` con `IsAdminRole` (admin del tenant); la tarea `apply_scheduled_cancellations` (ver `context-2026-10-04.md`) aplica el corte.

---
*Sincronizado: 2026-10-09 (actualización manual con lo integrado en `dev` del 2026-10-03 al 2026-10-09, sin nuevo snapshot de commits) | Contrastado con el audit de producto del 2026-10-02 (rama `stg`): terracore-back `64c2956`, terracore-front `14f4a59`, terracore-page `90e810f`. Última base `dev` del sync de modelos: back `a51ef5e`, page `a5e37fe`*
