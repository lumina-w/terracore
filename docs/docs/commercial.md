# TerraCore - Comercial

> Última actualización: 2026-10-04
> Documento vivo, sin fecha en el nombre. La fecha de modificación va en esta cabecera.
> Contrastado con el audit de producto del plan Semilla (2026-10-02), hecho sobre la rama `stg` (back `64c2956`, front `14f4a59`, page `90e810f`). Donde este documento o `business-model-2026-10-04.md` contradecían al audit, manda el audit. La landing se corrige en paralelo en `terracore-page` y no se toca desde aquí.
> Fuentes: `product-2026-10-04.md` (manda sobre funcionalidades disponibles), `business-model-2026-10-04.md` (oferta comercial y precios), `context-2026-10-04.md`, `status-2026-10-04.md`, `roadmap-2026-10-19.md`, `data-model-2026-10-04.md`, y las decisiones editoriales del 2026-09-29.
> Regla: solo se documenta lo respaldado por el proyecto o por una decisión editorial fechada. Lo que no puede determinarse queda como [PENDIENTE].
> Este documento es el canónico de las reglas editoriales, de los claims comerciales y de la formulación de la oferta de Profesional; `brand.md` las referencia en vez de repetirlas. Las funcionalidades, los planes, los límites y el flujo de trial y cobro viven en `product-2026-10-04.md`, y los precios de lista en `business-model-2026-10-04.md`; aquí solo se referencian.
> Trato al cliente: de tú a tú (decisión de la dueña, 2026-10-03).
> Actualización del 2026-10-04: se ajustaron los claims de Excel, WhatsApp, notificaciones del dispositivo y exportación según lo integrado en `dev` (pendiente de promoción). Ninguno de esos claims se autoriza hasta que la función esté en producción.

## Reglas editoriales vigentes (decisión 2026-09-29)

1. `product` manda sobre las funcionalidades realmente disponibles. `business-model-2026-10-04.md` define la oferta comercial, pero no se usa para afirmar que una funcionalidad existe si `product` no la documenta como disponible.
2. Ante un conflicto entre documentos no se publica el claim hasta resolverlo. No se elige la versión más conveniente comercialmente.
3. Oferta al cliente (decisión de la dueña, 2026-10-03): solo se ofrecen Semilla (disponible) y Profesional (preventa con lista de espera; formulación canónica en "Oferta"). El trial es solo de Semilla (ver `product-2026-10-04.md`, Trial).
4. Una funcionalidad no desarrollada nunca se comunica como disponible. Puede mencionarse como futura solo con autorización pública explícita. Hoy no hay ninguna autorizada (ver "Roadmap").
5. "-42%": claim no autorizado para cualquier contenido, comercial o de marca, hasta que se documenten metodología, fuente y evidencia verificable.
6. Información interna privada por defecto (ver "Información interna"). No se reproduce aquí.
7. Diferenciadores: solo capacidades verificables documentadas en `product`. Sin comparaciones con competidores, que tampoco se inventan.

## Posicionamiento y voz comercial

Ver `brand.md` (Posicionamiento, Voz y tono, Pilares de contenido): declaración de posicionamiento, voz, tratamiento de tú a tú, recorrido de contenido y la alerta sobre "trazabilidad".

## Objetivo comercial

Documentado:

- Validar el plan Semilla mediante el trial de 14 días sin tarjeta (`business-model-2026-10-04.md`, Fases).

Las metas numéricas (clientes, MRR, fechas de fases) son información interna y no se reproducen en este documento.

[PENDIENTE] Objetivo comercial vigente expresable sin cifras internas (por ejemplo, criterio de éxito cualitativo del trial).

## Oferta

### Disponibilidad

| Plan | Estado | Trial | Comunicación |
|---|---|---|---|
| Semilla | Disponible | Sí, 14 días sin tarjeta. Es un beneficio temporal, aún sin fecha de retiro (ver `roadmap-2026-10-19.md`) | Se comunica |
| Profesional | En desarrollo. Preventa con lista de espera (formulación canónica abajo) | No | Solo como preventa con lista de espera; qué incluye lo documenta `product` |

**Formulación canónica de Profesional (decisión de la dueña, 2026-10-03):** Profesional está en desarrollo y se comunica como preventa con lista de espera. Para entrar a la lista, el cliente escribe por el formulario `#demo` de https://terracoreapp.co o por WhatsApp al +57 310 828 3088. No hay compra ni prueba gratuita de Profesional. Cualquier otro documento o pieza debe usar esta formulación o enlazarla, sin reescribirla.

### Semilla (`product` para funcionalidades, `business-model-2026-10-04.md` para condiciones y precio)

Funcionalidades, límites, trial, cancelación y qué pasa al vencer el trial: ver `product-2026-10-04.md` (Módulos por plan; Trial; Cobro, planes y suscripción). Precio de lista: `business-model-2026-10-04.md` (Planes); el primer cobro de fin de prueba es el precio de lista que se publica en la landing.

Condiciones comerciales (`business-model-2026-10-04.md`, Condiciones comerciales):

- Implementación en 24 horas (setup básico, invitación de usuarios, capacitación mínima). Es un proceso humano, no verificable por código.
- Soporte: el producto no tiene canal ni tiempos de respuesta (ver `product-2026-10-04.md`, Soporte y respaldos) y la landing promete WhatsApp en menos de 24 horas hábiles. [PENDIENTE] decisión comercial: canal y tiempos por plan; no se comunica ningún tiempo hasta definirlo.
- Sin mínimo de contrato.
- Cancelación con 30 días de aviso y trial de 14 días sin tarjeta: ver `product-2026-10-04.md` (Cobro; Trial).

### Profesional (preventa con lista de espera)

Estado y contacto: ver la formulación canónica arriba. Precio de lista: `business-model-2026-10-04.md` (Planes). Qué hay implementado por plan: `product`. Lo que se prometía y `product` no documenta queda en "Claims no autorizados".

Decisiones abiertas del audit que afectan la oferta (IVA y factura, facturación anual y descuentos, cómo se compra o se cambia de plan, si se muestra el monto del cobro de fin de trial): ver `open-findings-2026-10-04.md`, "Product decisions". Lo que dicen la landing y los Términos al respecto está en "Claims no autorizados".

[PENDIENTE] Términos del programa de referidos y comisiones (existe `Tenant.referral_code`; el modelo de negocio los menciona sin condiciones).
[PENDIENTE] Fecha de apertura de Profesional y cómo se contratará y cobrará cuando abra.

## Cliente ideal

Documentado:

- Cliente objetivo (empresa o finca del sector agropecuario colombiano, foco en Urabá, tipo de operación ganadera, agrícola o mixta): ver `product-2026-10-04.md` (Cliente objetivo; Tipo de operación).
- Semilla: operación pequeña de 2 a 3 personas que quiere probar antes de invertir y salir de Excel y WhatsApp (`business-model-2026-10-04.md`, Planes).
- Profesional (operación mixta compleja, equipo de 5 a 10): preventa con lista de espera (ver la formulación canónica en "Oferta"); se comunica solo lo que `product` documenta.
- Comprador (decisión 2026-09-29): dueño, gerente o administrador responsable de la operación.
- Criterios de descalificación: no se definen por ahora (decisión 2026-09-29).

[PENDIENTE] Tamaño de operación medido (hectáreas, cabezas de ganado, empleados) del cliente Semilla.
[PENDIENTE] Revisión del cliente objetivo (`product` lo marca "pendiente de revisión").

## Problemas que resolvemos

Documentado: el problema que TerraCore reemplaza (registro en Excel, cuadernos y WhatsApp, y la fragmentación de la operación) está en `product-2026-10-04.md` (Qué es TerraCore) y en `brand.md` (Posicionamiento).

[PENDIENTE] Dolores del cliente en sus propias palabras. No hay investigación documentada.
[PENDIENTE] Costo del problema en cifras verificadas.
[PENDIENTE] Problemas por segmento.

## Diferenciadores

Capacidades verificables documentadas en `product` y disponibles en Semilla. No hay comparación con competidores. Son las de la tabla "Autorizados" (Claims comerciales), con estas precisiones:

- Alcance por sede: en Semilla (tope de 1 sede) el selector de sede no aparece, así que este diferenciador solo se ve con Profesional.
- Trabajo sin conexión: cada registro se versiona y los conflictos se detectan.

Documentadas en `product` pero no disponibles en Semilla (no usar como diferenciador hoy): exportación CSV con flujo de aprobación, herramientas, rol Colaborador.

## Proceso de conversión

Disponible hoy (Semilla):

1. Landing de TerraCore.
2. Trial de 14 días sin tarjeta, self-serve.
3. Implementación en 24 horas.
4. Al vencer el trial: ver `product-2026-10-04.md` (Trial).

Captura de leads: el formulario `#demo` de la landing. Almacenamiento, campos y aviso por correo: ver `data-model-2026-10-04.md` (Almacenamiento fuera del backend).

Profesional: lista de espera por el formulario `#demo` o por WhatsApp (ver "Oferta"); no hay trial ni compra.

[PENDIENTE] Definición de "demo": qué incluye, quién la da y cómo se agenda (solo el trial está documentado como disponible).
[PENDIENTE] Decidir si el comportamiento al vencer el trial sin tarjeta ni cancelación programada se comunica así y qué mensaje recibe el cliente (los avisos de prueba, ver `product-2026-10-04.md`, Trial).
[PENDIENTE] Tiempo de respuesta y seguimiento de un lead entrante.
[PENDIENTE] Uso comercial de los códigos de licencia (`LicenseCode`): quién los entrega y cuándo.
[PENDIENTE] Prospección activa: ningún doc la define.

## CTAs y URLs

URLs de la landing, la app y staging: ver `context-2026-10-04.md` (Ambientes).

| Elemento | Valor | Fuente |
|---|---|---|
| Formulario de leads | Ancla `#demo` de la landing (`ContactForm.astro`), endpoint `/api/lead` | `context` |
| CTA principal | Trial de 14 días sin tarjeta (Semilla) | `product` |
| Landing | https://terracoreapp.co | decisión de la dueña, 2026-10-03 |
| WhatsApp | +57 310 828 3088 | decisión de la dueña, 2026-10-03 |
| Lista de espera de Profesional | Formulario `#demo` de la landing y WhatsApp | decisión de la dueña, 2026-10-03 |
| Correo comercial | contact@luminaw.co | decisión comercial del 2026-07-16; no es canal de la lista de espera |

[PENDIENTE] Texto exacto de cada botón de la landing.
[PENDIENTE] URL de registro o inicio del trial.
[PENDIENTE] URL de precios y de Términos y Privacidad.
[PENDIENTE] Dominio de staging de la landing (`changelog` cita "www-stg"; `context` no lo lista).
[PENDIENTE] Agenda. Perfiles de redes sociales. Confirmar que el correo comercial sigue vigente.

## Objeciones

No hay objeciones documentadas.

Compromisos documentados que se pueden citar (no son objeciones registradas): los de "Condiciones comerciales" (implementación, sin mínimo de contrato, cancelación, trial) y además:

- Ventana de 90 días para entrega y borrado de datos (Términos y Privacidad, `status` #104): es lo que dicen los textos, pero el audit no la encuentra en el producto (ver "No autorizados").
- La cancelación no borra datos: el corte se aplica y la cuenta queda en solo lectura hasta la fecha efectiva (`data-model`, `product`).

[PENDIENTE] Lista de objeciones reales recibidas y respuesta aprobada a cada una.

## Claims comerciales

### Autorizados (verificados en `product`, disponibles en Semilla)

| Claim | Fuente |
|---|---|
| Trial de 14 días sin tarjeta, solo plan Semilla (beneficio temporal) | `product`, decisión 2026-09-29 |
| Profesional en preventa con lista de espera (contacto: formulario `#demo` y WhatsApp) | Decisión de la dueña, 2026-10-03 |
| Funciona sin conexión en Animales, Cultivos, Insumos, Producción, Salud Animal (vacunas) y Sedes; Panel y Finanzas de Semilla se calculan en el dispositivo. Siempre requieren conexión: ingreso, registro, cambio de contraseña, licencia y pago con tarjeta | `product`, audit |
| Alertas de próxima dosis de vacunas en la app (Alertas y calendario), una vez registrada la fecha | `product`, decisión 2026-10-03 |
| Módulos según tipo de operación (ganadera, agrícola, mixta) | `product` |
| Semilla: 1 sede activa y hasta 5 usuarios | `product` |
| Roles Administrador y Operario en Semilla | `product` |
| Importación CSV con plantilla en Animales, Cultivos, Insumos, Producción y Salud Animal (solo Administrador, solo CSV con coma; no decir "desde Excel" hasta que llegue a producción) | `product`, audit |
| Finanzas en Semilla: Resumen + Histórico | `product` |
| Cancelación con 30 días de aviso, pago con Wompi, historial de pagos | `product` |
| Sin mínimo de contrato, implementación en 24 horas (proceso humano, no verificable por código) | Oferta en `business-model-2026-10-04.md` |

### No autorizados: no usar en contenido público

| Claim | Motivo |
|---|---|
| "-42%" (cualquier redacción) | Sin metodología, fuente ni evidencia verificable. Autorizable solo tras documentarlo (decisión 2026-09-29) |
| Profesional como plan disponible, contratable o con trial | Solo existe la preventa con lista de espera (decisión 2026-10-03) |
| Ranking de rentabilidad de lotes | `product` no lo documenta (solo rentabilidad por lote, en Profesional) |
| Alertas automáticas de costo acumulado contra ingresos proyectados | `product` no lo documenta |
| Costos fijos y variables, mano de obra y salud por lote | Hoy en 0 (`data-model`, `product`) |
| Finanzas completa, por plan o por sede | `product` solo documenta pestañas por plan; `/finance/statements/` solo consolidado (`roadmap`) |
| Tratamientos de Salud Animal; que TerraCore "agenda el refuerzo y actualiza el estado de salud del animal"; avisos automáticos de vacunas por correo o push | No existen (ver `product`, Salud animal). Las alertas dentro de la app sí existen (ver Autorizados) |
| Soporte con tiempos de respuesta por plan (48 a 72 h, 24 a 48 h, 24 h, "WhatsApp en menos de 24 horas hábiles") | Sin canal, herramienta ni SLA en el producto (ver "Condiciones comerciales") |
| "Copia de seguridad automática cada noche" | Sin respaldo verificado (ver `product`, Soporte y respaldos, y `operations`, Backups) |
| Export completo en CSV y borrado de datos a los 90 días del cierre de la cuenta | No existen (ver `product`, Importación y exportación); Semilla no exporta |
| "Importas tu inventario desde Excel" | En producción hoy solo CSV separado por coma. La importación de Excel (`.xlsx`) ya está hecha en `dev`, pero aún no se promueve a producción: se puede comunicar cuando esté en producción (ver `product`, Importación y exportación, y `roadmap-2026-10-19.md`) |
| Avisos por WhatsApp ("recibe tus alertas por WhatsApp") | Ya está programado en `dev`, pero no envía nada hasta que la dueña configure Meta Business y se promueva a producción; sin fecha. No lo comuniques como disponible (ver `product`, Notificaciones por WhatsApp, y `operations`, WhatsApp) |
| Notificaciones en el dispositivo (push) de la app instalada | No existen: el service worker no tiene manejador `push` (ver `product`, Notas). Es una tarea aparte, pendiente |
| "Cultivos, Finanzas, Sedes o el Panel requieren conexión"; "Lo único que necesita internet es pagar con tarjeta" | Falsos: ver `product`, Offline-first |
| Facturación mensual o anual, descuentos por contratación anual, factura electrónica (Decreto 358 de 2020), "IVA no incluido" | Solo existe cobro mensual de 30 días, sin IVA sumado, sin factura ni recibo (ver `product`, Cobro). Los Términos (sección 5) además hablan de "mensual o anual" y de suspensión tras 30 días de mora, mientras el back pasa a solo lectura en el primer cobro fallido (audit) |
| "Pedido programado" de insumos, "rentabilidad visible en el dashboard" | No existen (audit); la rentabilidad por lote es de Profesional en Finanzas |
| "Siempre accesible 24/7" | Los Términos hablan de mejor esfuerzo, sin SLA |
| Cifras de ejemplo del hero y de los módulos (88, 3.202, 9.274, 6, +18%) | Son ejemplos fijos, no datos reales (audit) |
| Reportes a medida, exportación para contabilidad, API para ERP, DIAN/NIIF; forecasting financiero, multi-moneda, reportes PDF automatizados, facturación electrónica completa | Roadmap no autorizado para comunicación pública o fuera de alcance del MVP (`roadmap`) |
| SLA formal 99.9% | Sin SLA: los Términos hablan de mejor esfuerzo |
| Onboarding "sin errores" | Sin evidencia |
| Exportación CSV como beneficio de Semilla | Semilla no la incluye (`product`); en `dev` la app ya no muestra el botón en Semilla |
| Testimonios o casos de cliente (y presentar un caso de uso como caso de cliente real) | No hay ninguno documentado |
| Comparaciones con competidores | No documentadas |

## Roadmap

Funcionalidades futuras autorizadas para comunicación pública: ninguna (regla 4).

[PENDIENTE] Lista de funcionalidades futuras que la fundadora autorice comunicar, con la redacción aprobada.

## Información interna

Privada por defecto. No se usa en contenido público ni se reproduce en este documento:

- CAC
- LTV
- churn
- MRR
- metas comerciales internas
- rentabilidad interna
- proyecciones financieras
- métricas internas equivalentes

Las hipótesis internas viven en `business-model-2026-10-04.md` (protegido del sync). Solo se usan en contenido público con autorización explícita posterior.

## Contradicciones abiertas (no se convierten en claims)

- Trial en código: resuelto por el audit en la app (ver `product`, Trial). Sigue abierto el mensaje de la landing, que vende "diagnóstico gratis y luego 14 días" (la landing se corrige en paralelo).
- Landing pública y planes: la landing publicada puede seguir mostrando planes u ofertas distintas de la decisión del 2026-10-03 (Semilla y Profesional en preventa). No se puede verificar desde este repo (la landing se corrige en paralelo).
- Pilotos en Urabá: el modelo de negocio los cita como origen del "-42%". Su existencia y alcance no están documentados; `status` marca "clientes pagando" como pendiente de confirmar.
