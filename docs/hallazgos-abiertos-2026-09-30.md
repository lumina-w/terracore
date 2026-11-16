# Hallazgos abiertos tras las rondas 5 y 6

Deuda técnica y riesgos que las rondas de remediación detectaron y dejaron sin corregir a propósito (fuera de alcance, sin dueño o pendientes de decisión). Están agrupados por prioridad. Ninguno está en curso; cada uno indica dónde mirar y, cuando existe, la propuesta. Documento escrito a mano, no lo toca el sync diario. Al cerrar uno, bórralo de aquí en el mismo PR que lo corrige.

Rutas relativas a `backend/` en `terracore-back` y a `src/` en `terracore-front`, salvo que se indique otra cosa.

## Prioridad alta

- **`supply_used` en vacunas es explotable** (back, `health/serializers.py`, `health/services.py`).
  - Un usuario acotado a la sede A que registra una vacuna sobre un animal de A con `supply_used` de un insumo de la sede B, sin sede o borrado, recibe 201 y se descuenta ese stock con su `StockMovement`. El push de `/sync/` comparte la ruta.
  - Causa: `supply_used` es `TenantScopedPrimaryKeyRelatedField(Supply.objects.all())` y `discount_vaccine_supply` bloquea con `Supply.objects.select_for_update().get(pk, tenant)`, que incluye borrados. El lote de producción sí usa `get_consumable_supply` (vivo y con sede permitida).
  - Propuesta: acotar el queryset de `supply_used` a insumos vivos con `scope_to_permitted_facilities` (reutilizar o mover `get_consumable_supply`), añadir `deleted_at__isnull=True` al lock de `discount_vaccine_supply`, y probar por REST y por `/sync/`.
- **Cobros duplicados si la cola acumula copias** (back, `billing/tasks.py` `charge_single_tenant`, `billing/services.py` `mark_charge_failed`).
  - Un cobro rechazado o con error deja `next_billing_date` vencida; cada copia extra de la tarea vuelve a cobrar la tarjeta (reproducido: 3 copias con tarjeta rechazada, 3 llamadas a `charge_card`).
  - La caducidad de 12 h en beat reduce la exposición pero no la elimina. Falta idempotencia diaria de `charge_single_tenant`; queda para una ronda propia con análisis y pruebas.
- **Deploy a stg roto y `deploy-stg.sh` incompleto**: ver `operaciones-2026-09-30.md`.
- **Job `promote` del workflow compartido se interbloquea con el runner único**: ver `guia-desarrollo-2026-09-30.md`. Arreglo en `lumina-w/agents` (`shared-promote-dev-to-stg.yml`).
- **Un admin no puede llegar a actualizar la tarjeta desde ciertas pantallas** (front). Las pantallas completas para `past_due` con prueba vencida y para `cancelled` o `!active` (overlay z-300, `BlockedScreen` z-400 "Ir a Billing") tapan también `/suscripcion`.

## Prioridad media

- **Sin señal de alcance de sede en el pull incremental** (back `sync/`, front `lib/sync.ts`). Un usuario al que le revocan una sede sigue viendo esas filas offline hasta el pull completo diario. Propuestas: mandar los ids de sedes permitidas, una versión de alcance o tombstones en `build_pull`.
- **Un registro creado offline hacia una sede que se borró después** sale en `rejected` de `/sync/` y el front solo ofrece "Descartar": ese registro se pierde.
- **Descuento por dosis de vacuna vive en el front** (`useInsumos().adjust`) y el back no lo devuelve al borrar la vacuna (`return_vaccine_supply` solo devuelve `quantity_used` de `supply_used`). Propuesta documentada en front #201: descontar dentro del `transaction.atomic()` del create (REST y `after_create` de `/sync/`), guardar insumo y cantidad descontados en el registro, devolverlos en `delete_vaccine_record` y en el borrado por `/sync/`, y devolver un indicador `dose_decreased` para que el front deje de descontar.
- **`apply_push` aplica `supplies` antes que `vaccine_records`** (cada uno en su savepoint): si el registro encolado se rechaza, el descuento ya aplicado no se revierte.
- **Retención y exportación de datos** (back `core/middleware.py:157-181` `TrialExpiredMiddleware`, `billing/services.py` `apply_cancellation`).
  - Un tenant cancelado o moroso no puede pedir, aprobar ni consumir exportaciones aunque `docs/API.md` y el docstring de `apply_cancellation` lo prometen.
  - No existe tarea, comando ni modelo que borre o anonimice los datos de un tenant; los textos públicos dicen 90 días y los respaldos conservan copias por más tiempo. Decisión de producto y legal.
- **Un no admin puede leer historial de pagos y marca y últimos 4 de la tarjeta** (back `billing/views.py`, `PaymentListView` y `PaymentMethodView.get`, solo `IsAuthenticated`).
- **Tenant con prueba vencida que agrega tarjeta** sigue en solo lectura hasta el siguiente `check_expired_trials` (diario).
- **Aviso de prueba vencida a usuarios antiguos**: la primera ejecución de `check_trial_notifications` en un entorno con tenants viejos en `trial` con fecha vencida envía de golpe el aviso y la recomendación de plan a todos sus usuarios. No aplica si no hay usuarios reales.
- **Tenants dañados por el comportamiento anterior de billing** (licencia con tarjeta borrada en la prueba, `past_due` o `cancelled` incorrectos) no se repararon; requiere arreglo de datos. No aplica si no hay usuarios reales.
- **Contradicciones de la landing con el modelo de negocio** (no editadas): Enterprise "Reportes a medida y API" y "Base para integración DIAN/NIIF" figuran como futuro; horarios y tiempos de soporte; "diagnóstico gratis de 30 min" frente al flujo self-serve; "Pago mensual" frente a Términos 5 ("mensual o anual", el back solo cobra 30 días); "IVA no incluido" no está en el modelo de negocio. Decisión de copy.

## Prioridad baja

Back:
- `_notificar_stock_critico` (`notifications/`, lo importa `runscheduler`) no filtra `deleted_at__isnull=True`: la alerta diaria incluye insumos borrados.
- `_enrich_metadata` (`notifications/views.py`) tiene `except Exception: pass` sin `logger.exception`.
- En `ensure_notification_plan_access` (`notifications/services.py`) el `raise PermissionDenied` es código muerto: `IsProfessionalOrEnterprise().has_permission` ya lanza `ModuleNotAvailableError`.
- `LossRecord.animal/batch/supply` y `PurchaseItem.supply` solo validan tenant. `UserFacilityPermissionSerializer.facility` (`facilities/serializers.py`) acepta una sede con borrado suave.
- `SMTPRecipientsRefused` lleva el correo en su propio mensaje: el traceback de `logger.exception` puede escribirlo.
- `Notification.Type.CSV_IMPORT_REQUEST` conserva el label "Solicitud de importación"; cambiar `choices` genera migración. `csv_import_approved`, `csv_import_rejected` y `welcome` existen en el enum y el back no los emite.
- `fixed_costs` y `variable_costs` siguen en 0 en el resumen financiero (`finance/services.py`).
- `dashboard/services.py` podría reutilizar `Supply.low_stock_q()`; `decrease_supply_stock` tiene un parámetro `reason` sin usar.
- `docs/API.md`: el "Caso 5 - Trial expirado (middleware)" no coincide con la respuesta real de `TrialExpiredMiddleware` ("Tu acceso es de solo lectura..." con `billing_status`); todavía se menciona un plan "Trial" que no existe en Exports y Finance.
- Un create offline reintentado tras perder la respuesta llega como update con `quantity` absoluta y sin `updated_at`, y aún puede pisar un consumo intermedio. El conflicto por stock absoluto viejo es silencioso en el front (los `conflicts` no generan aviso en `sync_rejections`).
- Sin verificar: dos borrados simultáneos del mismo registro en PostgreSQL con hilos (depende del `select_for_update` existente).

Front:
- `BillingTrialBanner` (`components/billing/TrialBanner.tsx`) dice "Agrega tu método de pago" aunque el tenant ya tenga tarjeta.
- El botón "Registrar" de `VacunaForm` no se deshabilita mientras guarda: un doble clic puede crear dos registros con red.
- `supply_decreased.remaining` de la respuesta del create de vacuna no se escribe en Dexie (stock viejo hasta el siguiente sync, hasta 60 s). `useInsumos().refetch` no hace nada.
- `docs/ARCHITECTURE.md:100` aún cita `apiFetch()`.
- Animales no tiene bulk-delete en móvil (comportamiento previo).
- Primer login: el seed y el primer `syncAll` corren en paralelo (dos descargas completas), preexistente.

Landing (`terracore-page`):
- `constants.ts:192` dice "Cundinamarca (papa y hortalizas)": es expansión regional, no lista de cultivos del producto. "hortalizas" en `Impacto.astro` tampoco es una categoría del producto (sería "otro"). Decisión de copy.
- `.hero__stat-v` conserva `tabular-nums` de cuando había contadores (inofensivo).

Infraestructura y CI:
- `db`, `nginx`, `redis` y `front` sin rotación de logs.
- Los logs de contenedores no persisten entre deploys.
- `commitlint` de push falla en el squash de front #200 por `footer-max-line-length`; no es check requerido.
- Un proyecto de la organización comparte el VPS y hay un único runner de CI compartido con cola de hasta ~30 minutos por job.
