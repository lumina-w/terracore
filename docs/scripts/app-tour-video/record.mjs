// Records the "Recorrido por la app" scenes from the real TerraCore app.
//
// Scene capture, captions and zooms come from recorder.mjs.
//
// Usage: node scripts/app-tour-video/record.mjs <work-dir>
// Needs the app (APP_URL, default http://localhost:5173) with its API and a
// real administrator account with at least a month of data: TOUR_EMAIL and
// TOUR_PASSWORD (never committed), TOUR_FACILITY (the sede the video switches
// to) and TOUR_ANIMAL (a Holstein in that sede whose detail the video opens).

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { OVERLAY, chooseFacility as chooseFacilityIn, createRecorder, login } from './recorder.mjs';

const APP = process.env.APP_URL ?? 'http://localhost:5173';
const EMAIL = process.env.TOUR_EMAIL;
const PASSWORD = process.env.TOUR_PASSWORD;
const FACILITY = process.env.TOUR_FACILITY ?? 'Finca El Rancho Alto';
const ANIMAL = process.env.TOUR_ANIMAL ?? 'Estrella';
if (!EMAIL || !PASSWORD) throw new Error('Set TOUR_EMAIL and TOUR_PASSWORD');
const WORK = path.resolve(process.argv[2] ?? 'video-work');
const W = 1920;
const H = 1080;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => {
  localStorage.setItem('tc_tour_seen', 'true');
  // Start on "Todas las sedes" once; later choices in the video must stick.
  if (!sessionStorage.getItem('__tour_init')) {
    sessionStorage.setItem('__tour_init', '1');
    localStorage.removeItem('tc_active_facility');
    localStorage.setItem('tc_facility_all_chosen', '1');
  }
});
await ctx.addInitScript(OVERLAY);
// The phone mock-up: a 390x844 iframe of the app on a neutral stage, same
// origin so it shares the session.
await ctx.route(`${APP}/__phone-stage`, (route) =>
  route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><html><head><meta charset="utf-8"><style>
      html,body{margin:0;height:100%;background:linear-gradient(160deg,#f6f4ee 0%,#e9efe9 100%);}
      body{display:grid;place-items:center;}
      .phone{position:relative;padding:14px;border-radius:58px;background:#14281f;
        box-shadow:0 30px 70px rgba(20,40,31,.28),inset 0 0 0 2px #2c4a3c;}
      iframe{display:block;width:390px;height:844px;border:0;border-radius:44px;background:#fff;}
    </style></head><body><div class="phone"><iframe id="app" src="/panel"></iframe></div></body></html>`,
  }),
);

const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const { sleep, startScene, endScene, cap, capOff, zoom, moveTo, click, ring, typeSlow } =
  createRecorder(page, cdp, WORK, { width: W, height: H });

const sidebar = 'aside[data-tour="nav"]';
const navLink = (name) => page.locator(sidebar).getByRole('link', { name, exact: true });
const groupOf = (label) => page.locator(sidebar).getByText(label, { exact: true }).locator('..');

const chooseFacility = (name) => chooseFacilityIn(page, name);

// ------------------------------------------------------------- set up (off camera)

fs.mkdirSync(WORK, { recursive: true });
await login(page, APP, EMAIL, PASSWORD);
// The first sync fills the device database; the panel reads it on its next mount.
await page.goto(`${APP}/animales`);
await page.getByRole('button', { name: ANIMAL, exact: true }).waitFor();
await page.goto(`${APP}/panel`);
await page.locator('[data-tour="sync"]').waitFor();
const allSedes = page.locator('[data-cs-trigger][aria-label="Sede activa"]');
if (!(await allSedes.innerText()).includes('Todas las sedes'))
  await chooseFacility('Todas las sedes');
await page
  .getByText(/activos · \d+ hembras/)
  .first()
  .waitFor({ timeout: 20000 });
// The finance cards load last; the poster needs them.
await page.getByText('Resultado del mes').first().waitFor({ timeout: 30000 });
await page.getByText('Variación vs. mes anterior').first().waitFor({ timeout: 30000 });
const userName = await page.evaluate(async () => {
  const token = localStorage.getItem('tc_access') ?? sessionStorage.getItem('tc_access');
  const me = await fetch('/api/v1/auth/users/me/', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return (await me.json()).full_name;
});
await page.evaluate(() => window.scrollTo(0, 0));
await sleep(3000);
// Poster: a clean Panel Central, no cursor.
await page.evaluate(() => window.__tour.hide());
await page.mouse.move(W - 2, H - 2);
await sleep(600);
await page.screenshot({ path: path.join(WORK, 'poster.png') });
await page.evaluate(() => window.__tour.show(1100, 640));

// ---------------------------------------------------- 1. Cómo te mueves (desktop)

await startScene('02-nav');
cap('Tu Panel Central: el resumen de tu finca', { pos: 'bl', label: 'Recorrido por la app' });
await sleep(2200);
zoom(1.3, 300, 420);
await sleep(500);
cap('Los módulos se agrupan en el menú lateral', { pos: 'br', label: 'Menú lateral' });
for (const [label, ms] of [
  ['General', 900],
  ['Operación', 1300],
  ['Recursos', 1100],
  ['Gestión', 1300],
]) {
  await moveTo(groupOf(label).getByText(label, { exact: true }), { ms: 600, dx: 0.3 });
  await ring(groupOf(label), 6);
  await sleep(ms);
}
await ring(null);
zoom(1, W / 2, H / 2, 0.8);
await sleep(500);
cap('Colapsa o expande el menú para ganar espacio', { pos: 'br', label: 'Menú' });
await click('button[aria-label="Menú"]');
await sleep(1300);
await click('button[aria-label="Menú"]');
await sleep(1100);
zoom(1.3, 260, 960);
cap('Abre tu perfil o cierra sesión al pie del menú', { pos: 'br', label: 'Tu perfil' });
await moveTo(page.locator(sidebar).getByText(userName, { exact: true }).first(), { ms: 800 });
await ring(
  page.locator(sidebar).getByText(userName, { exact: true }).locator('xpath=ancestor::*[3]'),
  4,
);
await sleep(1500);
await ring(null);
await moveTo(page.locator(sidebar).locator('button').last(), { ms: 500 });
await sleep(1100);
zoom(1, W / 2, H / 2, 0.6);
await sleep(700);
await endScene();

// ---------------------------------------------------- 1b. Cómo te mueves (phone)

await page.evaluate(() => window.__tour.hide());
await page.goto(`${APP}/__phone-stage`);
const phone = page.frameLocator('#app');
await phone
  .getByText(/activos · \d+ hembras/)
  .first()
  .waitFor({ timeout: 30000 });
await sleep(1200);

await startScene('03-phone');
const tabBar = phone.locator('nav[data-tour="nav"]');
cap('En el celular, el menú va abajo', { pos: 'left', label: 'En el celular' });
await page.evaluate(() => window.__tour.show(1280, 900, true));
await moveTo(tabBar, { ms: 700, dx: 0.5, dy: 0.3 });
await ring(tabBar, 4);
await sleep(1600);
cap('Inicio, tus módulos diarios y Más', { pos: 'left', label: 'Barra inferior' });
await sleep(1300);
await ring(null);
await moveTo(tabBar.getByText('Más', { exact: true }), { ms: 500 });
await sleep(200);
await page.evaluate(() => window.__tour.ripple());
await tabBar.getByText('Más', { exact: true }).click();
cap('Más abre el resto de módulos, tu perfil y Cerrar sesión', { pos: 'left', label: 'Hoja Más' });
await sleep(2800);
await endScene();

// ---------------------------------------------------- 2. Herramientas del encabezado

await page.goto(`${APP}/panel`);
await page.locator('[data-tour="sync"]').waitFor();
await page
  .getByText(/activos · \d+ hembras/)
  .first()
  .waitFor({ timeout: 20000 });
await page.evaluate(() => window.__tour.show(1100, 520));
await sleep(800);

await startScene('04-header');
zoom(1.3, 1560, 260);
cap('Elige ver todas tus sedes o solo una', { pos: 'bl', label: 'Selector de sede' });
await click('[data-cs-trigger][aria-label="Sede activa"]');
await sleep(1300);
await click(page.locator('[data-cs-drop]').getByText(FACILITY, { exact: true }), {
  ms: 600,
});
await sleep(1600);
cap('Funciona incluso sin señal', { pos: 'bl', label: 'Sincronización' });
await moveTo('[data-tour="sync"]', { ms: 600 });
await ring('[data-tour="sync"]', 4);
await sleep(2300);
await ring(null);
cap('Búsqueda rápida: <kbd>Ctrl</kbd> + <kbd>K</kbd> o <kbd>⌘</kbd> <kbd>K</kbd>', {
  pos: 'bl',
  label: 'Búsqueda',
});
await moveTo('[data-tour="global-search"]', { ms: 600 });
await sleep(600);
zoom(1.2, 960, 380, 0.8);
await page.keyboard.press('Control+k');
await sleep(1000);
await typeSlow('Herramientas');
await sleep(900);
await page.keyboard.press('Enter');
cap('Salta directo a cualquier módulo', { pos: 'bl', label: 'Búsqueda' });
await sleep(1900);
zoom(1.3, 1560, 260, 0.8);
cap('Tus avisos, en la campana', { pos: 'bl', label: 'Notificaciones' });
await click('[data-tour="notifications"]', { ms: 700 });
await sleep(2000);
await page.keyboard.press('Escape');
await sleep(500);
cap('Documentación y tour guiado, siempre a la mano', { pos: 'bl', label: 'Ayuda' });
await moveTo('[data-tour="docs"]', { ms: 600 });
await ring('[data-tour="docs"]', 4);
await sleep(1300);
await moveTo('[data-tour="tour"]', { ms: 500 });
await ring('[data-tour="tour"]', 4);
await sleep(1400);
await ring(null);
zoom(1.25, 1600, 860, 1.0);
cap('¿Dudas? Escríbenos por WhatsApp', { pos: 'bl', label: 'Soporte' });
const whatsapp = page.locator('a[href*="wa.me"], a[href*="whatsapp"]').last();
await moveTo(whatsapp, { ms: 900 });
await ring(whatsapp, 6);
await sleep(2200);
await ring(null);
zoom(1, W / 2, H / 2, 0.8);
await sleep(900);
await endScene();

// ---------------------------------------------------- 3. Se adapta a tu finca

await startScene('05-operation');
cap('Se adapta a tu finca', { pos: 'tr', label: 'Suscripción' });
await click(navLink('Suscripción'), { ms: 800 });
await sleep(1300);
await page
  .getByText('Tipo de operación', { exact: true })
  .first()
  .evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
await sleep(1300);
const ganadera = page.getByRole('button', { name: /Ganadera/ });
const agricola = page.getByRole('button', { name: /Agrícola/ });
const mixta = page.getByRole('button', { name: /Mixta/ });
const gBox = await ganadera.boundingBox();
zoom(1.3, gBox.x + 300, gBox.y);
cap('Elige el tipo de operación: Ganadera, Agrícola o Mixta', {
  pos: 'tr',
  label: 'Tipo de operación',
});
const mBox = await mixta.boundingBox();
await ring(
  {
    x: gBox.x,
    y: gBox.y,
    width: mBox.x + mBox.width - gBox.x,
    height: mBox.y + mBox.height - gBox.y,
  },
  8,
);
await moveTo(ganadera, { ms: 700 });
await sleep(800);
await moveTo(agricola, { ms: 500 });
await sleep(800);
await moveTo(mixta, { ms: 500 });
await sleep(900);
await ring(null);
await click(ganadera, { ms: 700 });
await sleep(500);
zoom(1, W / 2, H / 2, 0.8);
cap('Muestra solo los módulos que usa tu finca, sin borrar datos', {
  pos: 'tr',
  label: 'Ganadera',
});
await sleep(600);
await ring(page.locator(sidebar).getByText('Operación', { exact: true }).locator('..'), 6);
await sleep(2400);
await ring(null);
await click(mixta, { ms: 800 });
await sleep(1300);
cap('El menú también se adapta a tu rol: Administrador, Operario o Colaborador', {
  pos: 'tr',
  label: 'Roles',
});
await ring(page.locator(sidebar).getByText('Gestión', { exact: true }).locator('..'), 6);
await sleep(3300);
await ring(null);
await sleep(300);
await endScene();

// ---------------------------------------------------- 4. Patrón de uso diario

await startScene('06-tables');
cap('Todas las tablas funcionan igual', { pos: 'bl', label: 'Animales' });
await click(navLink('Animales'), { ms: 800 });
await page.getByRole('button', { name: ANIMAL, exact: true }).waitFor();
await sleep(1400);
const search = page.getByPlaceholder(/Buscar nombre/);
zoom(1.3, 700, 470);
cap('Busca mientras escribes', { pos: 'bl', label: 'Búsqueda' });
await click(search, { ms: 700 });
await typeSlow('Holstein', 120);
await sleep(1700);
await page.keyboard.press('Control+a');
await page.keyboard.press('Backspace');
await sleep(700);
const razaFilter = page.locator('th').filter({ hasText: /^Raza/i }).locator('button').last();
const rBox = await razaFilter.boundingBox();
zoom(1.3, rBox.x + 40, rBox.y + 180);
cap('Filtra por columna y toca Listo', { pos: 'bl', label: 'Filtros' });
await click(razaFilter, { ms: 900 });
await sleep(900);
await click(page.getByText('Holstein', { exact: true }).last(), { ms: 600 });
await sleep(700);
await click(page.getByRole('button', { name: /Listo/ }), { ms: 600 });
await sleep(1500);
zoom(1, W / 2, H / 2, 0.8);
cap('Toca una fila para abrir su ficha', { pos: 'bl', label: 'Detalle' });
await click(page.getByRole('button', { name: ANIMAL, exact: true }), { ms: 900 });
await sleep(600);
zoom(1.2, 960, 420);
await sleep(2400);
await page.keyboard.press('Escape');
zoom(1, W / 2, H / 2, 0.7);
await sleep(800);
cap('Crea registros desde el botón del módulo', { pos: 'bl', label: 'Crear' });
await click(page.getByRole('button', { name: /Agregar animal/ }), { ms: 900 });
await sleep(600);
zoom(1.15, 640, 460);
await sleep(2400);
zoom(1, W / 2, H / 2, 0.7);
await click(page.getByRole('button', { name: 'Cancelar', exact: true }), { ms: 700 });
await sleep(1000);
capOff();
await sleep(400);
await endScene();

// ------------------------------------------------------ clean up (off camera)

const clear = page.getByRole('button', { name: /Limpiar filtros/ });
if (await clear.isEnabled()) await clear.click();
await chooseFacility('Todas las sedes');
await browser.close();
console.log(`done: ${WORK}`);
