// Edits the scenes recorded by record.mjs into the final web video.
//
//   1. Renders the title cards and the on-screen captions (HTML + Playwright).
//   2. Per scene: resamples the screencast to 30 fps, applies the eased zoom
//      keyframes on the 2880x1620 frames, scales to 1920x1080 and fades the
//      captions in and out (sharp), then encodes a near-lossless clip.
//   3. Joins the clips with short crossfades, lays the music under them and
//      encodes the deliverable (H.264, yuv420p, +faststart, size capped) plus
//      the WebP poster.
//
// Usage: node scripts/app-tour-video/build.mjs <work-dir> [out-dir]
// Needs ffmpeg on PATH and <work-dir>/music-raw.wav from music.py.

import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const WORK = path.resolve(process.argv[2] ?? 'video-work');
const OUT = path.resolve(process.argv[3] ?? path.join(ROOT, 'public/videos'));
const FPS = 30;
const W = 1920;
const H = 1080;
// Title cards render at 1.5x; the screencast always arrives at 1920x1080 (Chrome caps it
// at the CSS viewport), so zooms on app scenes upscale with Lanczos.
const DPR = 1.5;
const XFADE = 0.35;
const CAPTION_FADE = 0.3;
// What to cut: record.mjs leaves no video.json (the app tour); other recorders
// write one with their own slug, title cards, scenes and size cap.
const SPEC = {
  slug: 'recorrido-app',
  intro: ['Recorrido por la app', 'Encuentra todo y muévete con confianza'],
  outro: ['Empieza a explorar tu finca en TerraCore', 'Guía completa en docs.terracoreapp.co'],
  scenes: ['02-nav', '03-phone', '04-header', '05-operation', '06-tables'],
  targetMb: 11,
  ...(fs.existsSync(path.join(WORK, 'video.json'))
    ? JSON.parse(fs.readFileSync(path.join(WORK, 'video.json'), 'utf8'))
    : {}),
};
const TARGET_MB = SPEC.targetMb;
// Near-lossless, fast and available in every ffmpeg build.
const INTERMEDIATE = ['-c:v', 'mjpeg', '-q:v', '2', '-pix_fmt', 'yuvj420p'];
const HAS_X264 = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], {
  encoding: 'utf8',
}).stdout.includes('libx264');

const INTRO = { name: '01-intro', duration: 2.6, headTrim: 0, tailTrim: 0 };
const OUTRO = { name: '99-outro', duration: 3.5, headTrim: 0, tailTrim: 0 };
// Each recording opens with a moment of set-up (first frame, cursor parking).
const HEAD_TRIM = 0.45;
// ...and closes with a short settle after the last action.
const TAIL_TRIM = 0.3;
const SCENES = SPEC.scenes;

// ----------------------------------------------------------------- rendering

const FONT_CSS = `
  @font-face { font-family: Inter; font-weight: 100 900; src: url(/fonts/inter-normal-latin.woff2) format('woff2'); }
  @font-face { font-family: Inter; font-weight: 100 900; src: url(/fonts/inter-normal-latin-ext.woff2) format('woff2');
    unicode-range: U+0100-024F, U+1E00-1EFF; }
  @font-face { font-family: JBMono; src: url(/fonts/jetbrains-mono-latin.woff2) format('woff2'); }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: ${W}px; height: ${H}px; font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; }
`;

const CAPTION_CSS = `
  body { background: transparent; position: relative; }
  .cap { position: absolute; max-width: 800px; padding: 18px 28px 20px 24px; border-radius: 16px;
    background: rgba(27, 67, 50, 0.96); border-left: 6px solid #e07a1f;
    box-shadow: 0 16px 40px rgba(10, 25, 18, 0.35), 0 2px 8px rgba(10, 25, 18, 0.25); }
  .label { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; font-size: 14px; font-weight: 700;
    letter-spacing: 0.12em; text-transform: uppercase; color: #f4a261; }
  .label::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: #f4a261; }
  .text { font-size: 30px; line-height: 1.25; font-weight: 600; color: #ffffff; letter-spacing: -0.01em; }
  kbd { display: inline-block; min-width: 38px; padding: 0 9px; border: 1px solid rgba(255, 255, 255, 0.55);
    border-bottom-width: 3px; border-radius: 8px; background: rgba(255, 255, 255, 0.14); font-family: JBMono, monospace;
    font-size: 22px; line-height: 34px; text-align: center; color: #ffffff; vertical-align: 2px; }
  .bl { left: 312px; bottom: 44px; }
  .br { right: 132px; bottom: 44px; }
  .tr { right: 48px; top: 100px; }
  .left { left: 140px; top: 50%; transform: translateY(-50%); max-width: 520px; }
  .left .text { font-size: 38px; }
`;

const CARD_CSS = `
  body { display: grid; place-items: center; text-align: center; color: #fff;
    background: radial-gradient(1200px 700px at 50% 38%, #2d6a4f 0%, #1b4332 55%, #12301f 100%); }
  .tile { width: 132px; height: 132px; margin: 0 auto 26px; border-radius: 30px; background: #fff;
    display: grid; place-items: center; box-shadow: 0 18px 40px rgba(0,0,0,.25); }
  .tile img { width: 96px; height: 96px; }
  .brand { font-size: 30px; font-weight: 700; letter-spacing: -.01em; }
  .tag { margin-top: 4px; font-size: 14px; font-weight: 700; letter-spacing: .22em; color: #f4a261; }
  h1 { margin-top: 46px; font-size: 76px; font-weight: 700; letter-spacing: -.025em; }
  p { margin-top: 18px; font-size: 30px; font-weight: 500; color: rgba(255,255,255,.78); }
  .bar { width: 72px; height: 5px; margin: 34px auto 0; border-radius: 3px; background: #e07a1f; }
`;

const card = (title, subtitle) => `
  <div><div class="tile"><img src="/logo.png" alt=""></div>
  <div class="brand">TerraCore</div><div class="tag">CAMPO INTELIGENTE</div>
  <h1>${title}</h1><p>${subtitle}</p><div class="bar"></div></div>`;

async function renderAssets(captions) {
  const dir = path.join(WORK, 'assets');
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const pages = {};
  for (const [key, dpr] of [
    ['caption', 1],
    ['card', DPR],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width: W, height: H },
      deviceScaleFactor: dpr,
    });
    await ctx.route('https://render.local/**', (route) => {
      const url = new URL(route.request().url());
      const file = path.join(ROOT, 'public', decodeURIComponent(url.pathname));
      if (url.pathname !== '/' && fs.existsSync(file)) return route.fulfill({ path: file });
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html><body></body></html>',
      });
    });
    pages[key] = await ctx.newPage();
    await pages[key].goto('https://render.local/');
  }
  const render = async (kind, css, body, file) => {
    const p = pages[kind];
    await p.setContent(
      `<!doctype html><html><head><meta charset="utf-8"><base href="https://render.local/"><style>${FONT_CSS}${css}</style></head><body>${body}</body></html>`,
    );
    await p.evaluate(() => document.fonts.ready);
    await p.waitForLoadState('networkidle');
    await p.screenshot({ path: file, omitBackground: kind === 'caption' });
  };
  await render(
    'card',
    CARD_CSS,
    card(...SPEC.intro),
    path.join(dir, 'intro.png'),
  );
  await render(
    'card',
    CARD_CSS,
    card(...SPEC.outro),
    path.join(dir, 'outro.png'),
  );
  for (const c of captions) {
    const label = c.label ? `<div class="label">${c.label}</div>` : '';
    await render(
      'caption',
      CAPTION_CSS,
      `<div class="cap ${c.pos}">${label}<div class="text">${c.text}</div></div>`,
      c.png,
    );
  }
  await browser.close();
}

// ------------------------------------------------------------------ editing

const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function zoomAt(zooms, t) {
  let state = { scale: 1, cx: W / 2, cy: H / 2 };
  for (let i = 0; i < zooms.length; i++) {
    const z = zooms[i];
    if (t < z.t) break;
    const next = zooms[i + 1];
    // Where this move ends: its own end, or cut short by the next keyframe.
    const until = Math.min(t, next ? next.t : Infinity);
    const k = ease(Math.min(1, (until - z.t) / z.dur));
    state = {
      scale: state.scale + (z.scale - state.scale) * k,
      cx: state.cx + (z.cx - state.cx) * k,
      cy: state.cy + (z.cy - state.cy) * k,
    };
  }
  return state;
}

function cropFor({ scale, cx, cy }, SW, SH) {
  const k = SW / W;
  const w = Math.round(SW / scale);
  const h = Math.round(SH / scale);
  const left = Math.round(Math.min(Math.max(cx * k - w / 2, 0), SW - w));
  const top = Math.round(Math.min(Math.max(cy * k - h / 2, 0), SH - h));
  return { left, top, width: w, height: h };
}

const alphaCache = new Map();
async function captionLayer(png, opacity) {
  const level = Math.round(opacity * 20) / 20;
  const key = `${png}@${level}`;
  if (!alphaCache.has(key)) {
    const { data, info } = await sharp(png)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const out = Buffer.from(data);
    for (let i = 3; i < out.length; i += 4) out[i] = Math.round(out[i] * level);
    alphaCache.set(key, {
      input: out,
      raw: { width: info.width, height: info.height, channels: 4 },
    });
  }
  return alphaCache.get(key);
}

function ffmpeg(args, opts = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    stdio: 'inherit',
    ...opts,
  });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
}

async function renderScene(
  { name, duration, frames, captions, zooms, headTrim = HEAD_TRIM, tailTrim = TAIL_TRIM },
  dir,
  clip,
) {
  const enc = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-s',
      `${W}x${H}`,
      '-r',
      String(FPS),
      '-i',
      '-',
      ...INTERMEDIATE,
      clip,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = new Promise((res, rej) =>
    enc.on('close', (c) => (c === 0 ? res() : rej(new Error(`encode ${name}`)))),
  );
  const total = Math.round((duration - headTrim - tailTrim) * FPS);
  const { width: SW, height: SH } = await sharp(path.join(dir, frames[0].file)).metadata();
  let src = 0;
  let lastKey = '';
  let last = null;
  for (let i = 0; i < total; i++) {
    const t = i / FPS + headTrim;
    while (src + 1 < frames.length && frames[src + 1].t <= t) src++;
    const crop = cropFor(zoomAt(zooms, t), SW, SH);
    const layers = [];
    for (const c of captions) {
      const o = Math.min(1, (t - c.start) / CAPTION_FADE, (c.end - t) / CAPTION_FADE);
      if (o > 0) layers.push([c.png, o]);
    }
    const key = JSON.stringify([src, crop, layers.map(([p, o]) => [p, Math.round(o * 20)])]);
    if (key !== lastKey) {
      let img = sharp(path.join(dir, frames[src].file));
      if (crop.width !== SW || crop.height !== SH || crop.left || crop.top) img = img.extract(crop);
      img = img.resize(W, H, { kernel: 'lanczos3' });
      if (layers.length) {
        const flat = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
        img = sharp(flat.data, { raw: flat.info }).composite(
          await Promise.all(layers.map(([p, o]) => captionLayer(p, o))),
        );
      }
      last = await img.removeAlpha().raw().toBuffer();
      lastKey = key;
    }
    if (!enc.stdin.write(last)) await new Promise((r) => enc.stdin.once('drain', r));
  }
  enc.stdin.end();
  await done;
  console.log(`clip ${name}: ${(duration - headTrim - tailTrim).toFixed(2)} s`);
}

// -------------------------------------------------------------------- main

const scenes = SCENES.map((name) => {
  const dir = path.join(WORK, 'scenes', name);
  const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
  tl.captions.forEach((c, i) => (c.png = path.join(WORK, 'assets', `${name}-cap${i}.png`)));
  return { ...tl, dir };
});
await renderAssets(scenes.flatMap((s) => s.captions));

const cardScene = (spec, file) => ({
  ...spec,
  dir: path.join(WORK, 'assets'),
  frames: [{ file, t: 0 }],
  captions: [],
  zooms: [{ t: 0, dur: spec.duration, scale: 1.04, cx: W / 2, cy: H / 2 }],
});
const all = [cardScene(INTRO, 'intro.png'), ...scenes, cardScene(OUTRO, 'outro.png')];

const clipsDir = path.join(WORK, 'clips');
fs.mkdirSync(clipsDir, { recursive: true });
const clips = [];
for (const s of all) {
  const clip = path.join(clipsDir, `${s.name}.mkv`);
  await renderScene(s, s.dir, clip);
  const trim = (s.headTrim ?? HEAD_TRIM) + (s.tailTrim ?? TAIL_TRIM);
  clips.push({ clip, duration: Math.round((s.duration - trim) * FPS) / FPS });
}

// Crossfade chain.
const inputs = clips.flatMap((c) => ['-i', c.clip]);
let graph = '';
let prev = '[0:v]';
let offset = 0;
for (let i = 1; i < clips.length; i++) {
  offset += clips[i - 1].duration - XFADE;
  const out = i === clips.length - 1 ? '[v]' : `[x${i}]`;
  graph += `${prev}[${i}:v]xfade=transition=fade:duration=${XFADE}:offset=${offset.toFixed(3)}${out};`;
  prev = out;
}
const total = offset + clips.at(-1).duration;
const joined = path.join(WORK, 'joined.mkv');
ffmpeg([...inputs, '-filter_complex', graph.slice(0, -1), '-map', '[v]', ...INTERMEDIATE, joined]);

// Music: reverb, stereo, about -22 LUFS, 1.5 s fade in, 2.5 s fade out.
const music = path.join(WORK, 'music.m4a');
ffmpeg([
  '-i',
  path.join(WORK, 'music-raw.wav'),
  '-af',
  `aresample=48000,highpass=f=50,lowpass=f=7000,aecho=0.8:0.6:70|140:0.22|0.12,pan=stereo|c0=c0|c1=c0,` +
    `atrim=0:${total.toFixed(3)},loudnorm=I=-22:TP=-3:LRA=7,` +
    `afade=t=in:st=0:d=1.5,afade=t=out:st=${(total - 2.5).toFixed(3)}:d=2.5`,
  '-c:a',
  'aac',
  '-b:a',
  '96k',
  music,
]);

// Two-pass encode sized under TARGET_MB.
fs.mkdirSync(OUT, { recursive: true });
const videoKbps = Math.floor((TARGET_MB * 8 * 1024 * 1024) / total / 1000 - 100);
const mp4 = path.join(OUT, `${SPEC.slug}.mp4`);
const common = ['-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 2)];
const final = [
  '-i',
  joined,
  '-i',
  music,
  '-map',
  '0:v',
  '-map',
  '1:a',
  '-c:a',
  'copy',
  '-shortest',
  '-movflags',
  '+faststart',
];
if (HAS_X264) {
  const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', `${videoKbps}k`, ...common];
  const passlog = path.join(WORK, 'x264pass');
  ffmpeg([
    '-i',
    joined,
    ...x264,
    '-pass',
    '1',
    '-passlogfile',
    passlog,
    '-an',
    '-f',
    'mp4',
    '/dev/null',
  ]);
  ffmpeg([...final, ...x264, '-pass', '2', '-passlogfile', passlog, mp4]);
} else {
  // Distro builds without libx264 (Fedora's ffmpeg-free) still ship OpenH264.
  ffmpeg([
    ...final,
    '-c:v',
    'libopenh264',
    '-profile:v',
    'high',
    '-rc_mode',
    'bitrate',
    '-b:v',
    `${videoKbps}k`,
    '-maxrate',
    `${videoKbps * 3}k`,
    '-allow_skip_frames',
    '0',
    ...common,
    mp4,
  ]);
}

await sharp(path.join(WORK, 'poster.png'))
  .resize(W, H)
  .webp({ quality: 82 })
  .toFile(path.join(OUT, `${SPEC.slug}-poster.webp`));

const mb = fs.statSync(mp4).size / 1024 / 1024;
console.log(`video: ${mp4} (${total.toFixed(1)} s, ${mb.toFixed(2)} MB, ${videoKbps} kb/s)`);
