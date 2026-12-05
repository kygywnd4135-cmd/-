/* MG kit — time-driven motion graphics for frame-by-frame rendering.
 *
 * A scene is a pure function of t (seconds): render(t) sets every element's style from t.
 * No CSS transitions/animations, no Date.now(), no Math.random() — so any frame can be
 * rendered in any order, by several browser pages in parallel, and comes out identical.
 *
 *   MG.scene({ w: 1920, h: 1080, fps: 24, dur: 6, render(t) { ... } })
 *
 * Open the html in a browser = live preview (space: pause, ←/→: 1 frame, shift+←/→: 1 s, 0: start).
 * kit/render.cjs drives it headless and screenshots every frame.
 */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;

  const ease = {
    linear: u => u,
    inQuad: u => u * u,
    outQuad: u => 1 - (1 - u) * (1 - u),
    inCubic: u => u * u * u,
    outCubic: u => 1 - Math.pow(1 - u, 3),
    inOutCubic: u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    outQuart: u => 1 - Math.pow(1 - u, 4),
    outQuint: u => 1 - Math.pow(1 - u, 5),
    inExpo: u => (u <= 0 ? 0 : Math.pow(2, 10 * u - 10)),
    outExpo: u => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
    inOutExpo: u => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2),
    outBack: u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
    // damped spring 0→1 with a little overshoot; settles by u≈1
    spring: u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(2 * Math.PI * 1.6 * u)),
  };
  const E = e => (typeof e === 'function' ? e : ease[e || 'outCubic']);

  /** eased progress 0..1 of the window [t0, t0+dur] */
  const p = (t, t0, dur, e) => E(e)(clamp((t - t0) / Math.max(1e-6, dur)));

  /** seeded RNG (mulberry32) — same seed, same numbers, every frame */
  function rng(seed) {
    let a = (seed * 2654435761) >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = a;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── music grid ───────────────────────────────────────────────────────────
  const grid = { bpm: 120, offset: 0 };
  /** time (s) of beat k on the grid set with MG.grid({ bpm, offset }) */
  const beat = k => grid.offset + (k * 60) / grid.bpm;

  // ── style setter ─────────────────────────────────────────────────────────
  const px = v => (typeof v === 'number' ? v + 'px' : v);
  const TR_KEYS = ['x', 'y', 'z', 'rx', 'ry', 'r', 'skx', 's', 'sx', 'sy'];
  const FI_KEYS = ['blur', 'bright', 'contrast', 'sat', 'hue'];
  /**
   * set(el, { x, y, z, s, sx, sy, r, rx, ry, skx, o, blur, bright, sat, hue, contrast, origin })
   * numbers are px / deg; strings pass through ('2em', '50%').
   */
  function set(el, st) {
    if (!el) return;
    const tr = [];
    if (st.x != null || st.y != null || st.z != null) tr.push(`translate3d(${px(st.x || 0)},${px(st.y || 0)},${px(st.z || 0)})`);
    if (st.rx != null) tr.push(`rotateX(${st.rx}deg)`);
    if (st.ry != null) tr.push(`rotateY(${st.ry}deg)`);
    if (st.r != null) tr.push(`rotate(${st.r}deg)`);
    if (st.skx != null) tr.push(`skewX(${st.skx}deg)`);
    if (st.s != null) tr.push(`scale(${st.s})`);
    if (st.sx != null || st.sy != null) tr.push(`scale(${st.sx ?? 1},${st.sy ?? 1})`);
    if (TR_KEYS.some(k => st[k] != null)) el.style.transform = tr.join(' ');   // untouched if no transform keys
    if (st.origin) el.style.transformOrigin = st.origin;
    const f = [];
    if (st.blur) f.push(`blur(${st.blur.toFixed(2)}px)`);
    if (st.bright != null) f.push(`brightness(${st.bright})`);
    if (st.contrast != null) f.push(`contrast(${st.contrast})`);
    if (st.sat != null) f.push(`saturate(${st.sat})`);
    if (st.hue) f.push(`hue-rotate(${st.hue}deg)`);
    if (FI_KEYS.some(k => st[k] != null)) el.style.filter = f.join(' ');
    if (st.o != null) {
      el.style.opacity = clamp(st.o);
      el.style.visibility = st.o <= 0.001 ? 'hidden' : 'visible';
    }
  }

  const mix = (a, b, u) => {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const va = a[k] ?? DEF[k], vb = b[k] ?? DEF[k];
      o[k] = typeof va === 'number' && typeof vb === 'number' ? lerp(va, vb, u) : u < 1 ? va : vb;
    }
    return o;
  };
  const DEF = { x: 0, y: 0, z: 0, s: 1, sx: 1, sy: 1, r: 0, rx: 0, ry: 0, skx: 0, o: 1, blur: 0, bright: 1, sat: 1, hue: 0, contrast: 1 };

  /** tween(el, t, t0, dur, from, to, ease) — numeric props of set() */
  function tween(el, t, t0, dur, from, to, e) {
    const st = mix(from, to, p(t, t0, dur, e));
    set(el, st);
    return st;
  }

  /**
   * keys(el, t, [[time, props, easeIntoThisKey], ...]) — keyframes; holds first/last outside.
   */
  function keys(el, t, ks) {
    let st = { ...ks[0][1] };
    for (let i = 1; i < ks.length; i++) {
      const [ta, a] = ks[i - 1], [tb, b, e] = ks[i];
      if (t >= ta) st = mix({ ...st, ...a }, { ...st, ...b }, p(t, ta, tb - ta, e));
    }
    set(el, st);
    return st;
  }

  // ── text ─────────────────────────────────────────────────────────────────
  let stageScale = 1;
  /**
   * split(el, 'char' | 'word') → span list (cached). Nested markup is kept, so
   * <div>All <span class="grad">siloed</span></div> works; .grad gradients stay
   * continuous across the letters even while they move independently.
   */
  function split(root, by = 'char') {
    if (root._mg) return root._mg;
    const out = [];
    const walk = node => {
      for (const ch of [...node.childNodes]) {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          const parts = by === 'word' ? ch.textContent.split(/(\s+)/) : [...ch.textContent];
          for (const s of parts) {
            if (!s) continue;
            const sp = document.createElement('span');
            sp.className = /^\s+$/.test(s) ? 'mg-ch mg-sp' : 'mg-ch';
            sp.textContent = s;
            frag.appendChild(sp);
            out.push(sp);
          }
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && !ch.classList.contains('mg-caret')) walk(ch);
      }
    };
    walk(root);
    root.querySelectorAll('.grad').forEach(g => {
      const gr = g.getBoundingClientRect(), bg = getComputedStyle(g).backgroundImage;
      g.querySelectorAll('.mg-ch').forEach(c => {
        const r = c.getBoundingClientRect(), k = 1 / stageScale;
        Object.assign(c.style, {
          backgroundImage: bg,
          backgroundSize: `${gr.width * k}px ${gr.height * k}px`,
          backgroundPosition: `${(gr.left - r.left) * k}px ${(gr.top - r.top) * k}px`,
          backgroundRepeat: 'no-repeat',
          webkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        });
      });
      g.style.backgroundImage = 'none';
    });
    root._mg = out;
    return out;
  }

  function order(n, how, seed) {
    const idx = [...Array(n).keys()];
    if (how === 'rtl') return idx.map(i => n - 1 - i);
    if (how === 'center') return idx.map(i => Math.abs(i - (n - 1) / 2));
    if (how === 'random') { const R = rng(seed || 7); return idx.map(() => R() * n); }
    return idx;
  }

  /**
   * blurIn(spans, t, t0, { stagger, dur, blur, dx, dy, s, ease, order })
   * letters arrive out of blur — the signature move of the reference promos.
   * dx/dy in em (start offset), s = start scale.
   */
  function blurIn(spans, t, t0, o = {}) {
    const { stagger = 0.035, dur = 0.55, blur = 22, dx = 0.35, dy = 0, s = 1, e = 'outCubic', how = 'ltr', seed } = o;
    const ord = order(spans.length, how, seed);
    spans.forEach((c, i) => {
      const u = p(t, t0 + ord[i] * stagger, dur, e);
      c.style.opacity = clamp(u * 1.6);
      c.style.filter = u < 1 ? `blur(${((1 - u) * blur).toFixed(2)}px)` : '';
      c.style.transform = `translate(${(1 - u) * dx}em,${(1 - u) * dy}em) scale(${lerp(s, 1, u)})`;
    });
  }

  /** blurOut — mirror of blurIn (letters dissolve into blur) */
  function blurOut(spans, t, t0, o = {}) {
    const { stagger = 0.02, dur = 0.4, blur = 22, dx = -0.25, dy = 0, s = 1, e = 'inCubic', how = 'ltr', seed } = o;
    if (t < t0) return;
    const ord = order(spans.length, how, seed);
    spans.forEach((c, i) => {
      const u = p(t, t0 + ord[i] * stagger, dur, e);
      if (u <= 0) return;
      c.style.opacity = clamp(1 - u * 1.3);
      c.style.filter = `blur(${(u * blur).toFixed(2)}px)`;
      c.style.transform = `translate(${u * dx}em,${u * dy}em) scale(${lerp(1, s, u)})`;
    });
  }

  /**
   * scatter(spans, t, t0, { dur, spread, rot, delay, seed, blur }) — letters fly in from
   * random offsets and lock into the word (the "Refresh" build).
   */
  function scatter(spans, t, t0, o = {}) {
    const { dur = 0.8, spread = 1.4, rot = 18, delay = 0.3, seed = 3, blur = 10, e = 'outExpo' } = o;
    const R = rng(seed);
    spans.forEach(c => {
      const dx = (R() * 2 - 1) * spread, dy = (R() * 2 - 1) * spread, rr = (R() * 2 - 1) * rot, d = R() * delay, s0 = 0.5 + R();
      const u = p(t, t0 + d, dur, e);
      c.style.opacity = clamp(u * 3);
      c.style.filter = u < 1 ? `blur(${((1 - u) * blur).toFixed(2)}px)` : '';
      c.style.transform = `translate(${dx * (1 - u)}em,${dy * (1 - u)}em) rotate(${rr * (1 - u)}deg) scale(${lerp(s0, 1, u)})`;
    });
  }

  /**
   * type(el, t, t0, { cps, caret, blink, caretOff }) — typewriter with a blinking caret.
   * Hidden letters take no space, so a centred line re-centres while it types (as in the refs).
   */
  function type(el, t, t0, o = {}) {
    const { cps = 16, caret = true, blink = 1.1, caretOff = Infinity } = o;
    const ch = split(el);
    const n = Math.floor(clamp((t - t0) * cps, 0, ch.length));
    ch.forEach((c, i) => (c.style.display = i < n ? '' : 'none'));
    if (!caret) return n;
    if (!el._caret) { el._caret = document.createElement('span'); el._caret.className = 'mg-caret'; }
    const cr = el._caret;
    if (n < ch.length) ch[n].parentNode.insertBefore(cr, ch[n]);
    else ch[ch.length - 1].parentNode.insertBefore(cr, ch[ch.length - 1].nextSibling);
    const typing = t >= t0 && n < ch.length;
    const on = typing || Math.floor((t - t0) * blink * 2) % 2 === 0;
    cr.style.visibility = on && t < caretOff && t >= t0 - 0.6 ? 'visible' : 'hidden';
    return n;
  }

  /** count(el, t, t0, dur, from, to, fmt) — number roll (e.g. 48% → 93%) */
  function count(el, t, t0, dur, a, b, fmt = v => Math.round(v) + '%', e = 'outCubic') {
    el.textContent = fmt(lerp(a, b, p(t, t0, dur, e)));
  }

  // ── layers & backgrounds ─────────────────────────────────────────────────
  const PAL = {
    // soft SaaS pastel (refs: zelios / Snowfire light scenes)
    saas: { base: '#f7f7fb', blobs: ['#7fe7f2', '#c9a7f5', '#ffc9b5', '#a9c5ff'] },
    // deep night glow (Snowfire dark section)
    night: { base: '#0b0716', blobs: ['#5a2ca0', '#d0612f', '#2b3fa8', '#8a3a8f'] },
    // this project's ad palette (comic intro → keep it for the MG so the film stays one piece)
    meme: { base: '#16042a', blobs: ['#7b5cff', '#f08a30', '#d6c4ec', '#3a1470'] },
    memeLight: { base: '#f6f2fb', blobs: ['#d6c4ec', '#ffd2ad', '#b9a6ff', '#ffe9d6'] },
  };

  /**
   * mesh(el, t, pal, { speed, size, amp }) — drifting radial-gradient blobs (gradient mesh).
   * pal = MG.pal.saas | {base, blobs:[...]}
   */
  function mesh(el, t, pal = PAL.saas, o = {}) {
    const { speed = 0.07, size = 55, amp = 22, seed = 1 } = o;
    const R = rng(seed);
    const g = pal.blobs.map((c, i) => {
      const ph = R() * 6.283, fx = 0.6 + R() * 0.8, fy = 0.6 + R() * 0.8;
      const bx = 15 + R() * 70, by = 15 + R() * 70;
      const x = bx + amp * Math.sin(ph + t * speed * 6.283 * fx);
      const y = by + amp * Math.cos(ph * 1.3 + t * speed * 6.283 * fy);
      return `radial-gradient(circle at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${c} 0%, ${c}00 ${size}%)`;
    });
    el.style.background = g.join(',') + `, ${pal.base}`;
  }

  /** flash(el, t, tMid, half, peak) — overlay opacity triangle (white/colour wash through a cut) */
  function flash(el, t, tm, half, peak = 1, e = 'outQuad') {
    const u = 1 - clamp(Math.abs(t - tm) / half);
    set(el, { o: peak * E(e)(u) });
  }

  /**
   * iris(el, t, t0, dur, { cx, cy, r0, r1, ease }) — circular reveal of el (Snowfire logo → white disc).
   * r1 defaults to "covers the whole frame".
   */
  function iris(el, t, t0, dur, o = {}) {
    const W = cfg.w, H = cfg.h;
    const { cx = W / 2, cy = H / 2, r0 = 0, e = 'inOutCubic' } = o;
    const r1 = o.r1 ?? Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 4;
    const r = lerp(r0, r1, p(t, t0, dur, e));
    el.style.clipPath = `circle(${r.toFixed(1)}px at ${cx}px ${cy}px)`;
    el.style.visibility = r <= 0.5 ? 'hidden' : 'visible';
    return r;
  }

  /** blurSwap(outEl, inEl, t, t0, dur, { blur, scale }) — scene A melts into blur, B sharpens in */
  function blurSwap(a, b, t, t0, dur, o = {}) {
    const { blur = 36, scale = 1.05 } = o;
    const u = clamp((t - t0) / dur);
    const ua = ease.inCubic(clamp(u / 0.65)), ub = ease.outCubic(clamp((u - 0.35) / 0.65));
    if (a) set(a, { o: 1 - ua, blur: ua * blur, s: lerp(1, scale, ua) });
    if (b) set(b, { o: ub, blur: (1 - ub) * blur, s: lerp(1 / scale, 1, ub) });
  }

  /** orbit(els, t, { cx, cy, rx, ry, speed, phase, depth }) — icons circling a centre with depth scale */
  function orbit(els, t, o = {}) {
    const { cx = cfg.w / 2, cy = cfg.h / 2, rx = 420, ry = 150, speed = 0.08, phase = 0, depth = 0.35 } = o;
    els.forEach((el, i) => {
      const a = 2 * Math.PI * (phase + i / els.length + t * speed);
      const z = Math.sin(a);
      el.style.left = `${cx + rx * Math.cos(a)}px`;
      el.style.top = `${cy + ry * z}px`;
      el.style.transform = `translate(-50%,-50%) scale(${1 + depth * z})`;
      el.style.zIndex = z > 0 ? 5 : 1;
      el.style.filter = z < -0.3 ? `blur(${((-z - 0.3) * 4).toFixed(2)}px)` : '';
    });
  }

  /** drawOn(path, t, t0, dur, ease) — SVG stroke write-on (handwriting / script / underline) */
  function drawOn(path, t, t0, dur, e = 'inOutCubic') {
    const L = (path._len ??= path.getTotalLength());
    path.style.strokeDasharray = `${L} ${L}`;
    path.style.strokeDashoffset = `${L * (1 - p(t, t0, dur, e))}`;
  }

  /**
   * seq(img, t, t0, { pattern, fps, count, loop }) — play a PNG/JPG sequence (e.g. a Dreamina clip
   * extracted with ffmpeg) frame-accurately. pattern: 'plates/run/%04d.jpg' (1-based).
   * <video> seeking is not frame-accurate headless; image sequences are. render.cjs waits for decode.
   */
  function seq(img, t, t0, o) {
    const { pattern, fps = cfg.fps, count, loop = false } = o;
    let i = Math.floor((t - t0) * fps);
    i = loop ? ((i % count) + count) % count : clamp(i, 0, count - 1);
    const src = pattern.replace(/%0(\d)d/, (_, w) => String(i + 1).padStart(+w, '0'));
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  }

  /** show(el, on) — cheap visibility toggle for shots outside their time window */
  const show = (el, on) => { el.style.display = on ? '' : 'none'; };

  // ── scene / seek / preview ───────────────────────────────────────────────
  const cfg = { w: 1920, h: 1080, fps: 24, dur: 5, render: () => {} };
  let stage;
  function scene(c) {
    Object.assign(cfg, c);
    const boot = async () => {
      stage = document.getElementById('stage');
      stage.style.width = cfg.w + 'px';
      stage.style.height = cfg.h + 'px';
      await document.fonts.ready;
      // setup(): split text etc. while everything is laid out and unscaled (gradient text measures here)
      if (cfg.setup) cfg.setup();
      if (!window.__MG_RENDER) preview();
      else seek(0);
      window.__MG_READY = true;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
  function seek(t) { cfg.render(t); return t; }

  function preview() {
    const fit = () => {
      stageScale = Math.min(innerWidth / cfg.w, innerHeight / cfg.h);
      stage.style.transformOrigin = '0 0';
      stage.style.transform = `translate(${(innerWidth - cfg.w * stageScale) / 2}px,${(innerHeight - cfg.h * stageScale) / 2}px) scale(${stageScale})`;
    };
    // split() measures in stage pixels; measure before scaling so gradients line up
    seek(0); fit(); addEventListener('resize', fit);
    const hud = document.createElement('div');
    hud.style.cssText = 'position:fixed;left:8px;bottom:6px;font:12px monospace;color:#fff;background:#0008;padding:2px 6px;z-index:9;pointer-events:none';
    document.body.appendChild(hud);
    let t = 0, last = performance.now(), playing = true;
    addEventListener('keydown', ev => {
      const f = 1 / cfg.fps;
      if (ev.code === 'Space') playing = !playing;
      if (ev.code === 'ArrowRight') { playing = false; t = Math.min(cfg.dur, t + (ev.shiftKey ? 1 : f)); }
      if (ev.code === 'ArrowLeft') { playing = false; t = Math.max(0, t - (ev.shiftKey ? 1 : f)); }
      if (ev.key === '0') t = 0;
    });
    const loop = now => {
      if (playing) t = (t + (now - last) / 1000) % cfg.dur;
      last = now;
      const ft = Math.floor(t * cfg.fps) / cfg.fps; // show exactly what the renderer will
      seek(ft);
      hud.textContent = `${ft.toFixed(2)}s  f${Math.round(ft * cfg.fps)}  ${playing ? '▶' : '❚❚'}`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  window.MG = {
    cfg, scene, seek, grid: g => Object.assign(grid, g), beat,
    clamp, lerp, ease, p, rng,
    set, tween, keys, show,
    split, blurIn, blurOut, scatter, type, count,
    pal: PAL, mesh, flash, iris, blurSwap, orbit, drawOn, seq,
  };
})();
