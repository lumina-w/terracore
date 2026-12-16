# Guía de redacción de la guía para clientes

> Última actualización: 2026-11-13
> Varias reglas de abajo (sede obligatoria, Producción sin conexión, Excel) describen comportamiento integrado en `dev` y en `stg`, pendiente de promoción a `main` (`product-2026-10-04.md`). Las del 2026-11-12 (stock de un lote, tarjeta, accesos por sede) y las del 2026-11-13 (dosis de una vacuna, recordatorios de próxima dosis, alerta de stock bajo, contraseña y sesiones, aceptación de los Términos, tarjeta y pagos del administrador, peso en la importación de Animales) están solo en `dev`. La guía se publica para clientes en producción: publica cada una cuando la función llegue a producción.

Reglas para escribir y mantener las páginas de `src/content/guide/` del sitio docs.terracoreapp.co.

Cada página es un archivo `src/content/guide/<grupo>/<slug>.mdx` con frontmatter (`title`, `summary`, `icon`).
`summary` es una sola frase. `icon` es un nombre de Lucide. Para agregar o quitar una página hay que
tocar también `GROUPS` en `src/utils/constants.ts` (la navegación y el orden de lectura salen de ahí).

## Quién lee esto y cómo hablarle

- Cliente final de TerraCore (cualquier plan): dueño, administrador u operario de una finca en Colombia. No es técnico.
- Solo nivel de producto: qué ve, qué toca, qué pasa. NADA técnico: nada de endpoints, tokens, JWT,
  bases de datos, IndexedDB, Celery, Wompi como API, 403/400, nombres de código, rutas de archivos, ramas ni
  commits. (Puedes decir "se cobra con tarjeta a través de Wompi" porque el cliente ve ese nombre, pero no más.)
- Tono: cercano, claro y directo, calmado y práctico. Trata de **tú** (nunca usted). Sin signos de exclamación,
  sin "¡Ups!", sin emojis. Frases cortas. Explica el "para qué" antes del "cómo".
- Sentence case en títulos y botones. Números en formato es-CO (18.420, 1.500,5, $ 189.000) con espacio antes de la
  unidad (412 kg, 12 L). Fechas largas ("3 de octubre de 2026").
- NUNCA uses la raya larga (em dash, U+2014) ni emojis. Usa coma, dos puntos, punto o paréntesis.
- Los textos que la app muestra (botones, pestañas, mensajes, nombres de campos) van EXACTOS y en **negrita**
  o entre comillas, tal como los vea el cliente (sácalos de los anexos del audit). No inventes textos de la app.
- Documenta el comportamiento ESPERADO. Si el audit marca algo como bug, error probable o "[A CONFIRMAR EN
  NAVEGADOR]", NO lo documentes como funcionalidad ni lo menciones; describe lo que debería pasar. Si algo es
  "[NO VERIFICADO]", dilo con prudencia solo si el cliente necesita saberlo.
- La guía documenta el producto completo (decisión de la dueña, 2026-11-17): todos los módulos y funciones
  (Herramientas, Compras, Proveedores, Rentabilidad, Pérdidas, rol Colaborador, varias sedes, exportar a CSV)
  sin decir a qué plan pertenece cada cosa. Qué incluye cada plan, sus topes y su disponibilidad viven solo en
  la sección Planes (`planes/semilla.mdx`, `planes/profesional.mdx`, `planes/enterprise.mdx`). Donde un número
  depende del plan (usuarios, sedes), escríbelo neutro ("según tu plan") y enlaza a `/planes/`.
- Decisiones de la dueña del producto que mandan sobre el audit:
  - Salud Animal SÍ genera recordatorios automáticos: cuando el usuario registra la fecha de la próxima dosis, la
    vacuna aparece en Alertas y en el calendario (alertas de vencidas y próximas a 30 días). La app NO programa el
    refuerzo por ti ni cambia el estado de salud del animal. En `dev` desde el 2026-11-13 llega además un aviso a
    la campana la víspera y uno cada día mientras la próxima dosis siga vencida y sin marcarse como aplicada
    (decisión de la dueña, 2026-11-12). Vive en `finca/salud-animal.mdx` ("Recordatorios de la próxima dosis");
    `numeros/notificaciones.mdx` lo resume y enlaza. Nunca escribas que las vacunas no avisan en la campana.
  - Importar: en producción hoy solo CSV. La importación de Excel (`.xlsx`) ya está hecha en `dev` y pendiente de promoción: no prometas Excel hasta que esté en producción; entonces se documenta en las páginas de importación (solo `.xlsx`, hasta 5 MB y 5.000 filas, las fórmulas no se calculan).
  - Implementación en 24 horas es una promesa comercial vigente de Semilla; no la contradigas.
  - Todo funciona sin conexión en los módulos de Semilla (Animales, Cultivos, Insumos, Producción, Salud Animal,
    Sedes, Panel Central y Finanzas). Registrarse, ingresar, ingresar con Google, cambiar contraseña, recuperar contraseña
    y pagar o guardar la tarjeta SÍ necesitan internet. Revisa el anexo 05 para los matices.
- Hay códigos de uso interno que NO se documentan para clientes (no los menciones). El código de referido sí se documenta.
- Cifras: usa SOLO las del audit (prueba 14 días sin tarjeta, 5 usuarios, 1 sede, roles Admin y Operario,
  cobro cada 30 días, cancelación con 30 días de aviso). Si dudas de una cifra, no la pongas.
- SIN PRECIOS: la guía no habla de precios. No pongas cifras de precio de los planes ni de cobros (nada de
  "COP 2.500.000"): di "el precio de tu plan" o "el valor de tu plan". Los plazos (30 días, 14 días) sí van. Los
  ejemplos de dinero de datos del cliente (costos de insumos, ventas en Finanzas) no son precios de plan y se quedan.
- Nombres de los módulos tal como aparecen en la app: Panel Central, Animales, Cultivos, Insumos, Producción,
  Salud Animal (con A mayúscula), Finanzas, Sedes, Usuarios, Suscripción, Notificaciones (Actividad). En la barra
  móvil la app muestra "Salud". "Salud animal" en minúscula solo como frase genérica o dentro de nombres como
  "Gastos salud animal".
- Dominios: la landing es https://terracoreapp.co y la app es https://app.terracoreapp.co.
- Más decisiones de la dueña (cada regla vive completa en UNA página y las demás la enlazan):
  - Notificaciones: por ahora los avisos son dentro de la app. Las notificaciones del dispositivo (la app es una
    PWA) se dicen con prudencia ("si tu navegador o dispositivo te ofrece activar las notificaciones de TerraCore,
    puedes permitirlas"). Los avisos por WhatsApp están en camino, sin fechas. Todo en
    `numeros/notificaciones.mdx` (sección "Recibir tus avisos"); `datos/instalar-app.mdx` solo resume y enlaza.
  - Veterinario: solo los usuarios con cargo exactamente Veterinario aparecen como responsables al registrar
    vacunas. La regla y el contacto (WhatsApp +57 310 828 3088, contact@luminaw.co) viven en
    `finca/salud-animal.mdx`, sección "Si como Administrador quieres poder registrar vacunas, cuéntanos".
  - Sede obligatoria: sin sede la app no deja crear registros ni importar CSV en ningún módulo; los registros
    quedan en la sede. El flujo del primer ingreso (perfil, equipo, sede) vive en `empezar/crear-cuenta.mdx`
    ("Tu primer ingreso") y la regla en `equipo/sedes.mdx` ("Tu sede es obligatoria"). Cada módulo lleva una nota
    corta con enlace. En CSV la columna Sede es opcional: vacía usa tu sede. Nunca escribas que los registros
    "nacen sin sede".
  - Producción sin conexión: el stock de los insumos usados SÍ se descuenta en el dispositivo; el valor definitivo
    se refleja en Insumos al sincronizar. No se ajusta a mano (se descontaría dos veces). No cites el aviso viejo
    "ajústalo en Insumos".
  - Stock de un lote (en `dev` desde el 2026-11-12): al editar un lote TerraCore ajusta el stock por la diferencia y al
    borrarlo devuelve los insumos al inventario, con conexión y sin ella. Nunca escribas que borrar un lote no
    devuelve insumos ni que hay que corregir el stock en Insumos. Una línea que solo tiene el nombre del insumo,
    sin vínculo con el inventario, no mueve stock. La regla vive en `finca/produccion.mdx` ("Editar un lote" y
    "Borrar un lote").
  - Tarjeta (en `dev` desde el 2026-11-12): para guardarla hay que marcar las dos casillas de **Documentos de
    Wompi** (términos y condiciones, y autorización de datos personales); una tarjeta guardada antes se ingresa
    de nuevo cuando la app lo pide. Todo en `suscripcion/tarjeta-pagos.mdx`.
  - Accesos por sede (en `dev` desde el 2026-11-12): quitarle a una persona su último acceso no le devuelve la vista
    completa; no ve registros hasta que se le dé acceso a una sede. Sus notificaciones siguen la misma regla. La
    regla vive en `equipo/sedes.mdx` ("Accesos por sede") y en `numeros/notificaciones.mdx` ("A quién le llegan").
  - Dosis de una vacuna (en `dev` desde el 2026-11-13): TerraCore descuenta la dosis del insumo de categoría Vacuna
    que se llama igual que la vacuna y la devuelve al eliminar el registro; si no alcanza, la vacunación se guarda
    y la app avisa. No escribas que el stock de una vacunación se ajusta a mano, salvo en ese aviso. La próxima
    dosis no puede ser anterior a la fecha de aplicación. Vive en `finca/salud-animal.mdx` ("La dosis se descuenta
    de tu insumo Vacuna").
  - Stock bajo (en `dev` desde el 2026-11-13): el aviso llega una sola vez, cuando el insumo pasa a estar por
    debajo del mínimo, no con cada movimiento. Vive en `finca/insumos.mdx` ("Alertas de stock").
  - Contraseña y sesiones (en `dev` desde el 2026-11-13): cambiar o restablecer la contraseña cierra la sesión en
    los demás dispositivos; en el que la cambió desde el perfil sigue dentro. Nunca escribas que no las cierra.
    Vive en `flujos/restablecer-contrasena.mdx` ("Qué cambia y qué no") y en `equipo/perfil.mdx`.
  - Términos (en `dev` desde el 2026-11-13): se aceptan al registrarse (con correo o con Google) y, una sola vez
    al entrar, en las cuentas invitadas o anteriores a la regla. Vive en `empezar/crear-cuenta.mdx` ("Aceptar los
    Términos al entrar"). No cites versiones ni fechas de los documentos.
  - Tarjeta y pagos (en `dev` desde el 2026-11-13): solo el Administrador ve la tarjeta y el historial de pagos; a
    los demás la pantalla no les muestra esas secciones. No cites los avisos "Solo un administrador puede agregar
    un método de pago." ni sus variantes. Una cuenta con pago pendiente ve la ventana **Acceso de solo lectura**,
    no **Plan requerido** (`flujos/solo-lectura.mdx`).
  - Importar Animales (en `dev` desde el 2026-11-13): el Peso admite coma o punto decimal (445,5), con hasta 2
    decimales y sin unidad. Vive en `datos/importar-csv.mdx`.
  - Prueba gratuita de 14 días: es un beneficio temporal (sin fecha de retiro).
  - Profesional está en preventa, con lista de espera: formulario de https://terracoreapp.co/#demo o WhatsApp
    +57 310 828 3088 (https://wa.me/573108283088). Vive en `planes/profesional.mdx`; no prometas que el
    cambio "queda activo" ni des más detalles del plan.

## Estructura recomendada de cada página

1. Un párrafo corto (2 a 4 líneas) que diga para qué sirve y cuándo se usa. Va ANTES del primer `##`.
2. Secciones con `##` (se usan en "En esta página"; entre 3 y 8). No uses `#` (el título sale solo del frontmatter).
   Usa `###` para subtemas.
3. Para módulos: Para qué sirve, Qué datos guardas (campos), Paso a paso (crear, editar, borrar), Buscar y filtrar,
   Quién puede hacer qué (Administrador / Operario), Sin conexión, Cómo se conecta con otros módulos,
   Avisos y mensajes que puedes ver, Lo que no hace (si evita confusión), Consejos.
4. Termina con una sección `## Siguientes pasos` con enlaces a 2 o 3 páginas relacionadas (enlaces absolutos con
   barra final, por ejemplo `[Salud Animal](/finca/salud-animal/)`).
5. Detalle: el cliente quiere el MAYOR detalle posible. Cubre cada pantalla, cada campo, cada botón, cada regla
   (límites, obligatorios, formatos), cada mensaje que el cliente pueda ver y cada flujo del módulo que aparezca en
   el audit para Semilla. Prefiere ser completo antes que breve, pero claro y sin relleno.

## Componentes disponibles (ya registrados, no necesitas importarlos)

Úsalos solo con estas propiedades. NO inventes componentes, clases, colores ni estilos. Todo lo demás es markdown.

### `<Steps>` y `<Step>`: procedimiento numerado

```mdx
<Steps title="Crear un animal" subtitle="Toma 1 minuto">
  <Step title="Abre Animales">En el menú lateral, toca **Animales**.</Step>
  <Step title="Toca Nuevo animal">
    Se abre un formulario. Completa al menos el **Código** y el **Tipo**.
  </Step>
</Steps>
```
`title` y `subtitle` de `Steps` son opcionales. El cuerpo de `Step` admite párrafos, listas y negritas.

REGLA MDX IMPORTANTE: si el cuerpo de un componente tiene más de una línea, una lista o varios párrafos, pon la
etiqueta de apertura y la de cierre en su propia línea, SIN sangría (columna 0; una etiqueta indentada después de una lista se interpreta como parte de la lista y rompe el build), y deja una línea en blanco antes y después del contenido
(si no, el build falla con "Expected a closing tag"). Ejemplo:

```mdx
<Step title="Completa el formulario">

Escribe el **Código** y elige el **Tipo**.

- El código no se puede repetir.
- La fecha no puede ser futura.

</Step>
```
Para cuerpos de una sola línea de texto puedes dejar todo en una línea, como en el primer ejemplo. Lo mismo
aplica a `Field`, `Notice` y `Card`.

### `<Fields>` y `<Field>`: referencia de campos o ajustes

```mdx
<Fields title="Datos del animal" subtitle="Lo que puedes guardar">
  <Field name="Código" tag="Obligatorio">Identifica al animal. No se repite. Máximo 50 caracteres.</Field>
  <Field name="Nombre" tag="Opcional">El nombre con el que lo conoces.</Field>
  <Field name="Fecha de registro" tag="Automático">La pone TerraCore sola.</Field>
</Fields>
```
`tag` solo acepta: `Obligatorio`, `Opcional`, `Automático` (o se omite).

REGLA DE CAMPOS (decisión de la dueña): los campos OBLIGATORIOS (y los Automáticos importantes) llevan descripción
completa con EJEMPLOS concretos. Los campos OPCIONALES solo se nombran, sin descripción: agrúpalos en un único
`<Field name="Campos opcionales" tag="Opcional">` cuyo cuerpo es solo la lista de nombres separados por coma.
Ejemplo:

```mdx
<Field name="Campos opcionales" tag="Opcional">Nombre, Raza, Fecha de nacimiento, Peso, Ubicación, Precio de adquisición, Sede, Nota.</Field>
```
Además, el cliente pidió MÁS descripción en general: explica el para qué y el contexto de cada pantalla, paso
y regla, con ejemplos de la vida de la finca.

### `<Notice>`: avisos dentro del texto

```mdx
<Notice tone="warning">Si superas el límite de usuarios, la app te lo avisa antes de guardar.</Notice>
```
`tone`: `brand` (dato útil), `info`, `success` (confirmación), `warning` (cuidado), `error` (riesgo, pérdida de
datos). Contenido: una o dos frases (admite listas cortas y enlaces). Máximo 2 o 3 por página.

### `<Shot>`: captura de pantalla (con variante móvil y resaltados opcionales)

```mdx
<Shot
  src="/capturas/animales-lista.webp"
  alt="Pantalla Animales con tres tarjetas de resumen y tabla"
  title="Lista de animales"
  hint="Pantalla Animales con tres tarjetas de resumen, filtros por estado de salud y la tabla con al menos 5 animales."
/>
```

Pon uno por cada pantalla importante (lista, formulario, detalle, ventana, aviso). `title` = nombre de la pantalla;
`hint` = qué debe mostrar exactamente la captura. Cuando `src` apunta a `/capturas/<nombre>.webp`, el componente
detecta automáticamente la variante móvil/tablet `/capturas/<nombre>-mobile.webp` (vista `max-width: 999px`).
También admite `highlights` y `mobileHighlights` para señalar controles o pestañas específicas sobre la imagen.

### `<Cards>` y `<Card>`: tarjetas de resumen o de enlace

```mdx
<Cards cols={3}>
  <Card title="Administrador" icon="shield-check">Control total de la cuenta.</Card>
  <Card title="Ver Animales" icon="paw-print" href="/finca/animales/">Registra y controla tu ganado.</Card>
</Cards>
```
`cols` = 2 o 3. `icon` es un nombre de Lucide (sin prefijo). `href` es opcional (la tarjeta se vuelve clicable).
`tone="accent"` resalta una tarjeta (úsalo como máximo una vez por grupo).

### `<Badge>`: etiqueta corta (por ejemplo dentro de tablas)

```mdx
<Badge tone="success">Sí</Badge> <Badge tone="neutral" dot={false}>No</Badge>
```
`tone`: `neutral`, `brand`, `success`, `warning`, `error`, `info`. `dot={false}` quita el punto. `size="sm"` la achica.

### Markdown nativo
Tablas markdown (se ven como la tabla del sistema de diseño), listas, **negrita**, `código` (solo para códigos de
registro como `BOV-001`), enlaces y `---`. No uses citas (`>`), ni HTML crudo, ni bloques de código largos.
Las tablas son buenas para: quién puede hacer qué, límites, estados, equivalencias.

## Iconos
Solo Lucide (en `icon` del frontmatter y de `Card`). Nombres válidos de Lucide en minúscula con guiones, por
ejemplo `paw-print`, `syringe`, `package`. Si el build falla por un icono, cámbialo por otro de Lucide.

## Cómo verificar tu trabajo
Desde la raíz del repo:
- `pnpm run build` debe terminar sin errores.
- `pnpm exec prettier --check "src/content/**/*.mdx"` (si falla, `pnpm exec prettier --write` sobre tus archivos).
- No hay rayas largas: `grep -rn "—" src/content/guide/<tu-grupo>` debe salir vacío.
