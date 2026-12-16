// Shared recording helpers for the guide videos (record.mjs, record-offline.mjs).
//
// Each scene is captured with the Chrome DevTools screencast (frames arrive only
// when the page repaints). Next to the frames every scene writes a timeline
// (captions and zoom keyframes, in seconds from the scene start) that build.mjs
// turns into the edited video. The fake cursor, ripple and ring come from
// overlay.js, injected into every page of the context.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OVERLAY = fs.readFileSync(path.join(HERE, 'overlay.js'), 'utf8');

/** Logs in with the tour account and waits for the first full sync. */
export async function login(page, app, email, password) {
  await page.goto(`${app}/login`);
  await page.locator('input[type=email]').fill(email);
  await page.locator('input[type=password]').fill(password);
  await page.getByRole('button', { name: /Entrar a TerraCore/ }).click();
  await page.waitForURL('**/panel');
  await page.getByText('Sincronizado', { exact: true }).waitFor({ timeout: 30000 });
}

/** Picks a sede in the header selector. */
export async function chooseFacility(page, name) {
  await page.locator('[data-cs-trigger][aria-label="Sede activa"]').click();
  await page.locator('[data-cs-drop]').getByText(name, { exact: true }).click();
}

export function createRecorder(page, cdp, work, { width = 1920, height = 1080 } = {}) {
  const sleep = (ms) => page.waitForTimeout(ms);
  const now = () => Date.now() / 1000;
  let scene = null;

  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (!scene) return;
    const file = `f${String(scene.frames.length).padStart(5, '0')}.jpg`;
    fs.writeFileSync(path.join(scene.dir, file), Buffer.from(data, 'base64'));
    scene.frames.push({ file, t: metadata.timestamp - scene.t0 });
  });

  async function startScene(name) {
    const dir = path.join(work, 'scenes', name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    scene = { name, dir, t0: now(), frames: [], captions: [], zooms: [] };
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
    // Force a first frame even if nothing moves.
    await page.evaluate(() => window.__tour?.ring(null));
    await page.mouse.move(width - 2, height - 2);
    await sleep(150);
  }

  async function endScene() {
    await sleep(200);
    await cdp.send('Page.stopScreencast');
    const s = scene;
    scene = null;
    s.duration = now() - s.t0;
    for (const c of s.captions) c.end ??= s.duration;
    fs.writeFileSync(
      path.join(s.dir, 'timeline.json'),
      JSON.stringify(
        {
          name: s.name,
          duration: s.duration,
          frames: s.frames,
          captions: s.captions,
          zooms: s.zooms,
        },
        null,
        1,
      ),
    );
    console.log(`scene ${s.name}: ${s.duration.toFixed(1)} s, ${s.frames.length} frames`);
  }

  const t = () => now() - scene.t0;

  /** Shows an on-screen caption (rendered in post) until `capOff` or the next caption. */
  function cap(text, { pos = 'bl', label } = {}) {
    capOff();
    scene.captions.push({ text, pos, label, start: t() });
  }
  function capOff() {
    const last = scene.captions.at(-1);
    if (last && last.end == null) last.end = t();
  }

  /** Zoom keyframe: reach `scale` centred on (cx, cy) CSS px over `dur` seconds. */
  function zoom(scale, cx = width / 2, cy = height / 2, dur = 0.9) {
    scene.zooms.push({ t: t(), dur, scale, cx, cy });
  }

  async function boxOf(target) {
    const loc = typeof target === 'string' ? page.locator(target).first() : target;
    await loc.waitFor({ state: 'visible' });
    return loc.boundingBox();
  }

  async function moveTo(target, { ms = 750, dx = 0.5, dy = 0.5 } = {}) {
    const b = await boxOf(target);
    const x = b.x + b.width * dx;
    const y = b.y + b.height * dy;
    await Promise.all([
      page.evaluate(([x, y, ms]) => window.__tour.move(x, y, ms), [x, y, ms]),
      page.mouse.move(x, y, { steps: 12 }),
    ]);
    return { x, y };
  }

  async function click(target, opts) {
    const { x, y } = await moveTo(target, opts);
    await sleep(180);
    await page.evaluate(() => window.__tour.ripple());
    await page.mouse.click(x, y);
  }

  async function ring(target, pad = 6) {
    const b = typeof target?.width === 'number' ? target : target ? await boxOf(target) : null;
    await page.evaluate(([b, pad]) => window.__tour.ring(b, pad), [b, pad]);
  }

  async function typeSlow(text, delay = 95) {
    for (const ch of text) await page.keyboard.type(ch, { delay });
  }

  return { sleep, startScene, endScene, cap, capOff, zoom, boxOf, moveTo, click, ring, typeSlow };
}
