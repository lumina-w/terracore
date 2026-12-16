# Checkpoint

## Current state

- Merged into `dev` via PR #455 (`5b9d0d08`, 2026-12-15 09:37 COT): responsive desktop and mobile/tablet screenshots and DOM-measured highlights for `empezar` and `finca`.
- Local dev servers, Docker containers, and the `docs/shot-highlights` worktree/branch were cleaned up after merge.

## Standard in effect

- **Desktop (`min-width: 1000px`):** `1440x900` saved as `docs/public/capturas/<name>.webp`.
- **Mobile and tablet (`max-width: 999px`):** `390x844` at `deviceScaleFactor: 2` saved as `docs/public/capturas/<name>-mobile.webp` (auto-detected by `Shot.astro`).
- **Callout highlights:** measure exact target rects with Playwright `.boundingBox()` before capturing, pass `zoom: 1` inside `highlights` and `mobileHighlights`, and set `arrow: 'top'` or `arrow: 'bottom'` on wide mobile boxes. Highlight active secondary tabs consistently across modules.
- **Forms:** capture with realistic, completely filled data and an active primary submit button (no red validation borders). Reset modal scroll to top before mobile captures.
- **Exceptions:** `ingreso.webp` / `ingreso-mobile.webp` intentionally has no highlights.

## Completed (PR #455)

- Components and docs: `Shot.astro` (auto `-mobile.<ext>`, `mobileHighlights`, `zoom: 1`), `Topbar.astro` (route tooltips only on disabled buttons), `docs/docs/site-authoring.md`.
- `empezar/`: `crear-cuenta.mdx`, `recorrido.mdx`.
- `finca/`: `animales.mdx`, `cultivos.mdx`, `produccion.mdx`, `salud-animal.mdx`, `insumos.mdx`, `herramientas.mdx`.

## Next up

Start from a fresh worktree cut off `origin/dev` and continue with:

1. `numeros/`: `panel.mdx`, `finanzas.mdx`, `movimientos.mdx`, `notificaciones.mdx`
2. `equipo/`: `sedes.mdx`, `usuarios.mdx`, `roles-permisos.mdx`, `perfil.mdx`
3. `suscripcion/`: `estado-cuenta.mdx`, `prueba-gratuita.mdx`, `tarjeta-pagos.mdx`, `cancelar.mdx`
4. `datos/`: `importar-csv.mdx`, `instalar-app.mdx`, `sin-conexion.mdx`
5. `flujos/`: `aceptar-invitacion.mdx`, `contrasena-temporal.mdx`, `cuenta-bloqueada.mdx`, `plan-requerido.mdx`, `recuperar-contrasena.mdx`, `restablecer-contrasena.mdx`, `solicitud-exportacion.mdx`, `solo-lectura.mdx`
6. Audit `planes/` and `referencia/` for any `<Shot>` entries.
