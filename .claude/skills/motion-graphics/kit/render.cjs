#!/usr/bin/env node
/* Render an MG scene (kit/mg.js) to PNG frames, optionally straight to mp4.
 *
 *   node render.cjs scene.html --out frames/ [--fps 24] [--from 0] [--to <dur>] [--jobs 4]
 *                   [--frames 0,12,40-48]       # only these frames (contact-sheet checks)
 *                   [--mp4 out.mp4 [--audio mix.wav] [--crf 18] [--light]]
 *
 * Frames are numbered from 0001 at --from. Scenes are pure functions of t, so the
 * frames are split across --jobs browser pages and rendered in parallel.
 * Uses the preinstalled Playwright/Chromium (require('playwright')).
 */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

function args() {
  const a = process.argv.slice(2), o = { html: a[0] };
  for (let i = 1; i < a.length; i++) {
    const k = a[i].replace(/^--/, '');
    if (k === 'light') o.light = true;
    else o[k] = a[++i];
  }
  return o;
}

function parseFrames(s) {
  const out = [];
  for (const part of s.split(',')) {
    const [a, b] = part.split('-').map(Number);
    if (b == null || isNaN(b)) out.push(a);
    else for (let i = a; i <= b; i++) out.push(i);
  }
  return out;
}

(async () => {
  const o = args();
  if (!o.html || !o.out) {
    console.error('usage: node render.cjs scene.html --out dir [--fps 24] [--from s] [--to s] [--jobs 4] [--frames 0,10-20] [--mp4 out.mp4 --audio a.wav]');
    process.exit(1);
  }
  const url = 'file://' + path.resolve(o.html);
  fs.mkdirSync(o.out, { recursive: true });
  const browser = await chromium.launch();

  const open = async () => {
    const page = await browser.newPage();
    await page.addInitScript(() => { window.__MG_RENDER = true; });
    page.on('pageerror', e => console.error('[page error]', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error('[console]', m.text()); });
    await page.goto(url);
    await page.waitForFunction(() => window.__MG_READY === true, null, { timeout: 30000 });
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
    const cfg = await page.evaluate(() => ({ w: MG.cfg.w, h: MG.cfg.h, fps: MG.cfg.fps, dur: MG.cfg.dur }));
    await page.setViewportSize({ width: cfg.w, height: cfg.h });
    return { page, cfg };
  };

  const first = await open();
  const cfg = first.cfg;
  const fps = Number(o.fps || cfg.fps);
  const from = Number(o.from || 0), to = Number(o.to ?? cfg.dur);
  const total = Math.round((to - from) * fps);
  const list = o.frames ? parseFrames(o.frames) : [...Array(total).keys()];
  const jobs = Math.max(1, Math.min(Number(o.jobs || 4), list.length));

  const pages = [first.page];
  for (let j = 1; j < jobs; j++) pages.push((await open()).page);

  const t0 = Date.now();
  let done = 0;
  await Promise.all(pages.map(async (page, j) => {
    for (let k = j; k < list.length; k += jobs) {
      const i = list[k];
      await page.evaluate(async t => {
        MG.seek(t);   // then wait for any image whose src changed this frame (MG.seq)
        await Promise.all([...document.images].map(im => (im.complete ? 0 : im.decode().catch(() => {}))));
      }, from + i / fps);
      await page.screenshot({ path: path.join(o.out, String(i + 1).padStart(4, '0') + '.png'), animations: 'disabled', caret: 'initial' });
      if (++done % 24 === 0) process.stdout.write(`\r${done}/${list.length}`);
    }
  }));
  await browser.close();
  const sec = (Date.now() - t0) / 1000;
  console.log(`\r${list.length} frames in ${sec.toFixed(1)}s (${(list.length / sec).toFixed(1)} fps) → ${o.out}`);

  if (o.mp4) {
    const a = ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(o.out, '%04d.png')];
    if (o.audio) a.push('-i', o.audio);
    a.push('-c:v', 'libx264', '-preset', 'medium', '-crf', String(o.crf || 18), '-pix_fmt', 'yuv420p');
    if (o.audio) a.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
    a.push(o.mp4);
    execFileSync('ffmpeg', a, { stdio: 'inherit' });
    if (o.light) {
      const light = o.mp4.replace(/\.mp4$/, '_light.mp4');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', o.mp4, '-vf', 'scale=1280:720', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27',
        '-pix_fmt', 'yuv420p', ...(o.audio ? ['-c:a', 'aac', '-b:a', '160k'] : []), light], { stdio: 'inherit' });
    }
    console.log('mp4 →', o.mp4);
  }
})().catch(e => { console.error(e); process.exit(1); });
