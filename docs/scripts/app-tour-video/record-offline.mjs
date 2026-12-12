// Records the "Trabajar sin conexión" scenes from the real TerraCore app.
//
// The connection is cut and restored with Playwright (`context.setOffline`),
// which is what the browser reports to the app: navigator.onLine and the
// online/offline events. Everything else is the app's own behaviour: the
// banner, the sync indicator, the pending dot and the automatic sync.
//
// Usage: node scripts/app-tour-video/record-offline.mjs <work-dir>
// Same stack and variables as record.mjs (TOUR_EMAIL, TOUR_PASSWORD,
// TOUR_FACILITY, APP_URL), plus TOUR_SUPPLY: the name of the insumo the video
// creates offline. The script deletes that insumo when it ends.

import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { OVERLAY, chooseFacility, createRecorder, login } from './recorder.mjs';

const APP = process.env.APP_URL ?? 'http://localhost:5173';
const EMAIL = process.env.TOUR_EMAIL;
const PASSWORD = process.env.TOUR_PASSWORD;
const FACILITY = process.env.TOUR_FACILITY ?? 'Finca El Rancho Alto';
const SUPPLY = process.env.TOUR_SUPPLY ?? 'Sal mineralizada';
if (!EMAIL || !PASSWORD) throw new Error('Set TOUR_EMAIL and TOUR_PASSWORD');
const WORK = path.resolve(process.argv[2] ?? 'video-work-offline');
const W = 1920;
const H = 1080;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H } });
await ctx.addInitScript(() => localStorage.setItem('tc_tour_seen', 'true'));
await ctx.addInitScript(OVERLAY);
// Against the Vite dev server: keep its HMR socket on a silent mock, or the
// client reloads the page when the connection comes back.
await ctx.routeWebSocket(/\?token=/, () => {});
// Holds the push of the next sync for a moment, so "Sincronizando" is readable.
let holdSyncMs = 0;
await ctx.route('**/api/v1/sync/**', async (route) => {
  if (route.request().method() === 'POST' && holdSyncMs) {
    await new Promise((r) => setTimeout(r, holdSyncMs));
    holdSyncMs = 0;
  }
  await route.continue();
});

const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const { sleep, startScene, endScene, cap, capOff, zoom, boxOf, moveTo, click, ring, typeSlow } =
  createRecorder(page, cdp, WORK, { width: W, height: H });

const indicator = page.locator('[data-tour="sync"]');
const banner = page.getByText(/^Sin conexión\. Trabajas con los datos guardados/);
const search = page.getByPlaceholder(/Buscar nombre/);
const centre = (b) => [b.x + b.width / 2, b.y + b.height / 2];

async function token() {
  return page.evaluate(
    () => localStorage.getItem('tc_access') ?? sessionStorage.getItem('tc_access'),
  );
}

async function deleteSupplies(name) {
  const t = await token();
  const res = await fetch(
    `${APP}/api/v1/inventory/supplies/?search=${encodeURIComponent(name)}&page_size=500`,
    {
      headers: { Authorization: `Bearer ${t}` },
    },
  );
  const body = await res.json();
  const rows = Array.isArray(body) ? body : (body.results ?? body.data);
  if (!Array.isArray(rows)) throw new Error(`supplies list: ${res.status} ${JSON.stringify(body)}`);
  for (const s of rows.filter((s) => s.name === name)) {
    await fetch(`${APP}/api/v1/inventory/supplies/${s.id}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${t}` },
    });
    console.log(`deleted supply ${s.code ?? s.id}`);
  }
}

async function pickOption(trigger) {
  await click(trigger, { ms: 500 });
  await sleep(450);
  const option = page.locator('[data-cs-drop] [role="option"], [data-cs-drop] button').first();
  await click(option, { ms: 450 });
}

// ------------------------------------------------------------- set up (off camera)

fs.mkdirSync(WORK, { recursive: true });
await login(page, APP, EMAIL, PASSWORD);
await deleteSupplies(SUPPLY);
await chooseFacility(page, FACILITY);
await page.goto(`${APP}/insumos`);
await search.waitFor();
await page.getByRole('button', { name: /Agregar insumo/ }).waitFor();
await sleep(2500);

// Poster: the same list without signal (banner and red indicator), no cursor.
await page.evaluate(() => window.__tour.hide());
await page.mouse.move(W - 2, H - 2);
await ctx.setOffline(true);
await banner.waitFor();
await sleep(900);
await page.screenshot({ path: path.join(WORK, 'poster.png') });
await ctx.setOffline(false);
await page.getByText('Sincronizado', { exact: true }).waitFor({ timeout: 30000 });
await banner.waitFor({ state: 'hidden' });
await sleep(1500);
await page.evaluate(() => window.__tour.show(1100, 620));

// ---------------------------------------------------- 1. Con señal

await startScene('02-online');
cap('Con señal, todo lo que registras llega al servidor', {
  pos: 'bl',
  label: 'Trabajar sin conexión',
});
await sleep(2200);
const iBox = await boxOf(indicator);
zoom(1.6, ...centre(iBox));
await sleep(400);
cap('Sincronizado: tu trabajo está a salvo', { pos: 'bl', label: 'Indicador de sincronización' });
await moveTo(indicator, { ms: 800 });
await ring(indicator, 5);
await sleep(2600);
await ring(null);
zoom(1, W / 2, H / 2, 0.8);
await sleep(900);
await endScene();

// ---------------------------------------------------- 2. Se va la señal

await startScene('03-offline');
cap('¿Se fue la señal en el campo?', { pos: 'bl', label: 'Sin conexión' });
await sleep(1600);
await ctx.setOffline(true);
await banner.waitFor();
await sleep(700);
const bBox = await boxOf(banner);
zoom(1.25, bBox.x + bBox.width / 2, bBox.y + 140);
cap('TerraCore te avisa y sigue funcionando con los datos de tu dispositivo', {
  pos: 'bl',
  label: 'Sin conexión',
});
await ring(banner.locator('..'), 6);
await sleep(3400);
await ring(null);
zoom(1.6, ...centre(await boxOf(indicator)));
cap('El indicador se pone en rojo', { pos: 'bl', label: 'Sin conexión' });
await moveTo(indicator, { ms: 700 });
await ring(indicator, 5);
await sleep(2400);
await ring(null);
zoom(1, W / 2, H / 2, 0.8);
await sleep(800);
await endScene();

// ---------------------------------------------------- 3. Registrar sin internet

await startScene('04-create');
cap('Registra como siempre, sin internet', { pos: 'bl', label: 'Nuevo insumo' });
await click(page.getByRole('button', { name: /Agregar insumo/ }), { ms: 900 });
const dialog = page.getByRole('dialog').last();
await dialog.getByText('Nuevo insumo').waitFor();
await sleep(600);
const dBox = await boxOf(dialog);
zoom(1.3, dBox.x + dBox.width / 2, dBox.y + 330);
const field = (label) =>
  dialog.locator('label', { hasText: label }).first().locator('xpath=..').locator('input').first();
await click(field('Nombre'), { ms: 700 });
await typeSlow(SUPPLY, 70);
await click(field('Cantidad'), { ms: 600 });
await typeSlow('50', 110);
await click(field('Mínimo'), { ms: 600 });
await typeSlow('10', 110);
zoom(1.3, dBox.x + dBox.width / 2, dBox.y + dBox.height - 360);
await pickOption(
  dialog
    .locator('label', { hasText: 'Ubicación' })
    .first()
    .locator('xpath=..')
    .locator('[data-cs-trigger]'),
);
await click(field('Costo unitario'), { ms: 600 });
await typeSlow('3500', 110);
await sleep(500);
zoom(1, W / 2, H / 2, 0.8);
await click(dialog.getByRole('button', { name: /Guardar cambios/ }), { ms: 800 });
await dialog.waitFor({ state: 'hidden' });
capOff();
await sleep(800);
cap('Queda guardado en tu dispositivo', { pos: 'bl', label: 'Guardado' });
await click(search, { ms: 700 });
await typeSlow(SUPPLY.split(' ')[0], 110);
await sleep(900);
const row = page.getByRole('row').filter({ hasText: SUPPLY }).first();
const dot = row.getByLabel('Pendiente de sincronizar');
await dot.waitFor();
const dotBox = await boxOf(dot);
zoom(1.7, ...centre(dotBox));
cap('El punto significa Pendiente de sincronizar', { pos: 'bl', label: 'Pendiente' });
await moveTo(dot, { ms: 800 });
await ring(dot, 8);
await sleep(2800);
await ring(null);
zoom(1.6, ...centre(await boxOf(indicator)));
cap('El indicador cuenta los cambios por enviar', { pos: 'bl', label: 'Sin conexión · 1' });
await moveTo(indicator, { ms: 800 });
await ring(indicator, 5);
await sleep(2600);
await ring(null);
zoom(1, W / 2, H / 2, 0.8);
await sleep(700);
await endScene();

// ---------------------------------------------------- 4. Vuelve la señal

await startScene('05-sync');
cap('Cuando vuelve la señal...', { pos: 'bl', label: 'Sincronización' });
await sleep(1400);
zoom(1.6, ...centre(await boxOf(indicator)));
await moveTo(indicator, { ms: 700 });
await sleep(500);
holdSyncMs = 2200;
await ctx.setOffline(false);
cap('...se envía solo, sin tocar nada', { pos: 'bl', label: 'Sincronizando' });
await page.getByText('Sincronizando', { exact: true }).waitFor({ timeout: 10000 });
await ring(indicator, 5);
await page.getByText('Sincronizado', { exact: true }).waitFor({ timeout: 30000 });
cap('Sincronizado: ya está en el servidor', { pos: 'bl', label: 'Sincronizado' });
await sleep(2200);
await ring(null);
zoom(1.7, ...centre(await boxOf(row)));
await dot.waitFor({ state: 'detached', timeout: 15000 });
cap('El punto desaparece y tu equipo ya lo puede ver', { pos: 'bl', label: 'Listo' });
await moveTo(row, { ms: 800, dx: 0.2 });
await sleep(2600);
zoom(1, W / 2, H / 2, 0.8);
cap('Consejo: abre la app con señal al menos una vez al día', { pos: 'bl', label: 'Consejo' });
await sleep(3400);
capOff();
await sleep(300);
await endScene();

// ------------------------------------------------------ clean up (off camera)

await deleteSupplies(SUPPLY);
await page.goto(`${APP}/panel`);
await chooseFacility(page, 'Todas las sedes');
await sleep(1500);
await browser.close();

fs.writeFileSync(
  path.join(WORK, 'video.json'),
  JSON.stringify(
    {
      slug: 'sin-conexion',
      intro: ['Trabajar sin conexión', 'Registra en el campo, aunque no haya señal'],
      outro: ['Trabaja tranquilo, con o sin señal', 'Guía completa en docs.terracoreapp.co'],
      scenes: ['02-online', '03-offline', '04-create', '05-sync'],
      targetMb: 8,
    },
    null,
    1,
  ),
);
console.log(`done: ${WORK}`);
