#!/usr/bin/env python3
"""verse.py — Spider-Verse "multiverse" print graphics for frame sequences (numpy + PIL).

The look of the Across-the-Spider-Verse studio logos: a stable logo/frame that keeps
"hopping universes" for 1-3 frames at a time (punk collage, comic burst, riso print, ink,
acid), halftone print dots, misregistered colour plates, extreme type crops, starbursts,
concentric rings, and a push-in through the halftone dots into a white bloom.

Everything takes and returns uint8 RGB arrays (H, W, 3). Deterministic: pass seeds.

    import sys; sys.path.insert(0, '<skill>/kit'); import verse as V
    a = V.load('frames/0100.png')
    V.save(V.hop(a, 'comic', seed=3), 'out/0100.png')

    python3 -I verse.py demo logo.png out_dir/      # 3.5 s showcase of every move (24 fps)
    python3 -I verse.py apply frames/ plan.txt      # apply a hop/crop/push plan in place (see apply())
"""
import math
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# ── palettes (inks) ─────────────────────────────────────────────────────────
INK = {
    'black': (10, 8, 14), 'white': (250, 248, 242), 'paper': (244, 238, 226),
    'red': (232, 36, 48), 'blue': (38, 62, 230), 'magenta': (255, 52, 190), 'cyan': (60, 232, 255),
    'pink': (255, 80, 170), 'teal': (0, 170, 190), 'yellow': (255, 222, 20), 'green': (80, 255, 110),
    'violet': (123, 92, 255), 'orange': (240, 138, 48), 'lavender': (214, 196, 236),
    'lime': (198, 255, 26), 'deep': (22, 4, 38),
}


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def save(a, p):
    Image.fromarray(a).save(p)


def lum(a):
    a = a.astype(np.float32)
    return (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 255.0


def _f(a):
    return a.astype(np.float32)


def _u8(a):
    return np.clip(a, 0, 255).astype(np.uint8)


def mix(a, b, alpha):
    """alpha: scalar or HxW in 0..1"""
    al = alpha if np.isscalar(alpha) else alpha[..., None]
    return _u8(_f(a) * (1 - al) + _f(b) * al)


def over(a, layer):
    """composite an RGBA PIL layer or uint8 RGBA array over RGB array a"""
    la = np.asarray(layer) if isinstance(layer, Image.Image) else layer
    al = la[..., 3:4].astype(np.float32) / 255.0
    return _u8(_f(a) * (1 - al) + _f(la[..., :3]) * al)


_GRID = {}


def _grid(H, W):
    if (H, W) not in _GRID:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        _GRID[(H, W)] = (x, y)
    return _GRID[(H, W)]


# ── print looks ─────────────────────────────────────────────────────────────
def duotone(a, dark, light, gamma=1.0, contrast=1.0):
    L = np.clip((lum(a) - 0.5) * contrast + 0.5, 0, 1) ** gamma
    return _u8(np.array(dark, np.float32) * (1 - L[..., None]) + np.array(light, np.float32) * L[..., None])


def tritone(a, c0, c1, c2):
    L = lum(a)[..., None]
    lo = np.array(c0, np.float32) * (1 - L * 2) + np.array(c1, np.float32) * (L * 2)
    hi = np.array(c1, np.float32) * (2 - L * 2) + np.array(c2, np.float32) * (L * 2 - 1)
    return _u8(np.where(L < 0.5, lo, hi))


def posterize(a, n=3):
    q = 255 / (n - 1)
    return _u8(np.round(_f(a) / q) * q)


def dots_alpha(level, cell=10, angle=45, x0=0, y0=0):
    """halftone coverage for a 0..1 'ink amount' map → anti-aliased dot alpha (HxW)"""
    H, W = level.shape
    x, y = _grid(H, W)
    th = math.radians(angle)
    c, s = math.cos(th), math.sin(th)
    u = ((x - x0) * c + (y - y0) * s) / cell
    v = (-(x - x0) * s + (y - y0) * c) / cell
    fu, fv = u - np.round(u), v - np.round(v)
    d = np.sqrt(fu * fu + fv * fv)
    r = 0.74 * np.sqrt(np.clip((level - 0.03) / 0.97, 0, 1))
    return np.clip((r - d) * cell + 0.5, 0, 1) * np.clip(r * cell * 2, 0, 1)   # no specks where level=0


def _smooth(L, cell):
    im = Image.fromarray(_u8(L * 255))
    return np.asarray(im.filter(ImageFilter.BoxBlur(max(1, cell / 2)))).astype(np.float32) / 255.0


def halftone(a, cell=10, angle=45, ink=INK['black'], paper=INK['paper'], gain=1.0):
    """one-ink halftone: dark areas → big dots"""
    level = np.clip((1 - _smooth(lum(a), cell)) * gain, 0, 1)
    al = dots_alpha(level, cell, angle)
    return _u8(np.array(paper, np.float32) * (1 - al[..., None]) + np.array(ink, np.float32) * al[..., None])


def halftone_rgb(a, cell=10, angles=(15, 75, 45), on='black'):
    """colour halftone. on='black': additive R/G/B dots (screen/LED look, SONY push-in).
    on='white': subtractive C/M/Y dots on paper (comic print, moiré)."""
    out = np.zeros_like(_f(a))
    for k, ang in enumerate(angles):
        ch = _smooth(_f(a)[..., k] / 255.0, cell)
        if on == 'black':
            out[..., k] = dots_alpha(ch, cell, ang) * 255
        else:
            out[..., k] = (1 - dots_alpha(1 - ch, cell, ang)) * 255
    return _u8(out)


def misregister(a, shifts=((8, 0), (0, 0), (-8, 0))):
    """shift R, G, B plates independently (print misregistration / chromatic fringe)"""
    out = np.empty_like(a)
    for k, (dx, dy) in enumerate(shifts):
        out[..., k] = np.roll(np.roll(a[..., k], dy, axis=0), dx, axis=1)
    return out


def fringe(a, d=8, angle=0):
    dx, dy = round(d * math.cos(math.radians(angle))), round(d * math.sin(math.radians(angle)))
    return misregister(a, ((dx, dy), (0, 0), (-dx, -dy)))


def grain(a, amount=14, seed=0):
    r = np.random.default_rng(seed)
    return _u8(_f(a) + r.normal(0, amount, a.shape[:2])[..., None])


def speckle(a, density=0.004, color=INK['white'], seed=0, size=2):
    r = np.random.default_rng(seed)
    H, W = a.shape[:2]
    m = r.random((H // size + 1, W // size + 1)) < density
    m = np.kron(m, np.ones((size, size), bool))[:H, :W]
    out = a.copy()
    out[m] = color
    return out


# ── geometry ────────────────────────────────────────────────────────────────
def crop_zoom(a, scale, cx=None, cy=None, resample=Image.BILINEAR):
    """zoom into (cx, cy) by scale (≥1), output same size"""
    H, W = a.shape[:2]
    cx = W / 2 if cx is None else cx
    cy = H / 2 if cy is None else cy
    w, h = W / scale, H / scale
    cx = min(max(cx, w / 2), W - w / 2)          # keep the crop inside the frame
    cy = min(max(cy, h / 2), H - h / 2)
    box = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
    return np.asarray(Image.fromarray(a).resize((W, H), resample, box=box))


def smear(a, y0, y1, axis=0, src=None):
    """stretch one row (axis=0) / column (axis=1) across a band — the 'pulled pixels' streak"""
    out = a.copy()
    if axis == 0:
        row = a[src if src is not None else y0]
        out[y0:y1] = row[None]
    else:
        col = a[:, src if src is not None else y0]
        out[:, y0:y1] = col[:, None]
    return out


def auto_mask(a, thr=60, grow=5, feather=1.5):
    """subject mask for a logo/type on a plain background (bg = median border colour)"""
    b = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]).astype(np.float32)
    bg = np.median(b, axis=0)
    d = np.abs(_f(a) - bg).sum(-1)
    m = Image.fromarray(_u8((d > thr) * 255)).filter(ImageFilter.MinFilter(3))   # drop texture specks
    if grow:
        m = m.filter(ImageFilter.MaxFilter(grow | 1))
    if feather:
        m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(m).astype(np.float32) / 255.0


# ── layers (RGBA PIL images) ────────────────────────────────────────────────
def starburst(W, H, cx, cy, r_in, r_out, spikes=16, color=INK['white'], outline=None, ow=10, seed=0, rot=0):
    """jagged comic burst (spikes with random lengths)"""
    rnd = random.Random(seed)
    pts = []
    n = spikes * 2
    for i in range(n):
        a = rot + 2 * math.pi * (i + rnd.uniform(-0.25, 0.25)) / n
        r = (r_out * rnd.uniform(0.75, 1.25)) if i % 2 == 0 else (r_in * rnd.uniform(0.85, 1.1))
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if outline:
        d.polygon(pts, fill=tuple(outline) + (255,), outline=tuple(outline) + (255,), width=ow)
    d.polygon(pts, fill=tuple(color) + (255,))
    return im


def rings(W, H, cx, cy, radii, width=40, colors=(INK['green'], INK['blue'])):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, r in enumerate(radii):
        c = colors[i % len(colors)]
        d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=tuple(c) + (255,), width=width)
    return im


def scribble(W, H, box, color=INK['white'], width=8, seed=0, n=1, steps=14):
    """zigzag marker scribbles inside box (x0, y0, x1, y1)"""
    rnd = random.Random(seed)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = box
    for _ in range(n):
        pts = [(rnd.uniform(x0, x1), rnd.uniform(y0, y1)) for _ in range(steps)]
        d.line(pts, fill=tuple(color) + (255,), width=width, joint='curve')
    return im


def torn_rects(W, H, colors, n=9, seed=0):
    """collage of skewed paper scraps (punk zine background)"""
    rnd = random.Random(seed)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(n):
        cx, cy = rnd.uniform(0, W), rnd.uniform(0, H)
        w, h = rnd.uniform(0.2, 0.6) * W, rnd.uniform(0.15, 0.5) * H
        a = rnd.uniform(-0.5, 0.5)
        pts = []
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            px, py = sx * w / 2 * rnd.uniform(0.85, 1.1), sy * h / 2 * rnd.uniform(0.85, 1.1)
            pts.append((cx + px * math.cos(a) - py * math.sin(a), cy + px * math.sin(a) + py * math.cos(a)))
        d.polygon(pts, fill=tuple(rnd.choice(colors)) + (255,))
    return im


# ── the universe hop ────────────────────────────────────────────────────────
STYLES = ('comic', 'punk', 'riso', 'ink', 'acid', 'rings', 'meme', 'blk')


def hop(a, style, seed=0, mask=None, cx=None, cy=None):
    """re-render frame `a` as an alternate-universe version (hold it 1-3 frames).
    mask: subject alpha (HxW 0..1); default auto_mask (works for logos/type on plain bg)."""
    H, W = a.shape[:2]
    m = auto_mask(a) if mask is None else mask
    cx = W / 2 if cx is None else cx
    cy = H / 2 if cy is None else cy
    rnd = random.Random(seed)
    if style == 'comic':        # magenta burst + cyan dots, subject fringed
        bg = np.full_like(a, (70, 14, 120))
        bg = over(bg, starburst(W, H, cx, cy, H * 0.25, H * 0.95, 18, INK['magenta'], INK['black'], 14, seed))
        bg = over(bg, starburst(W, H, cx, cy, H * 0.15, H * 0.5, 14, INK['white'], INK['black'], 10, seed + 1))
        dots = dots_alpha(np.full((H, W), 0.25, np.float32), 22, 30)
        bg = mix(bg, np.full_like(a, INK['cyan']), dots * 0.55)
        subj = fringe(a, 10)
        return mix(bg, subj, m)
    if style == 'punk':         # red/blue duotone zine collage, white subject with offset shadow
        bg = duotone(a, INK['black'], INK['red'])
        bg = over(bg, torn_rects(W, H, [INK['red'], INK['blue'], INK['black'], INK['paper']], 8, seed))
        bg = mix(bg, np.full_like(a, INK['black']), dots_alpha(np.full((H, W), 0.3, np.float32), 16, 45))
        shadow = np.roll(np.roll(m, 14, 0), 18, 1)
        out = mix(bg, np.full_like(a, INK['blue']), shadow)
        out = mix(out, duotone(a, INK['black'], INK['white'], contrast=1.6), m)
        out = over(out, scribble(W, H, (cx - W * 0.35, cy - H * 0.35, cx + W * 0.35, cy + H * 0.35), INK['white'], 7, seed, 2))
        return speckle(out, 0.003, INK['white'], seed)
    if style == 'riso':         # light paper, pink + teal plates out of register
        paper = np.full_like(a, INK['paper'])
        L = _smooth(lum(a), 3)
        pink = dots_alpha(np.clip(m * (0.25 + L), 0, 1), 9, 15)                 # light parts of the subject
        dk = np.clip(m * (1.1 - L * 1.4), 0, 1)                                  # its dark lines
        teal = dots_alpha(np.roll(np.roll(dk, 9, 0), -12, 1) * 0.95, 7, 75)
        out = mix(paper, np.full_like(a, INK['teal']), teal * 0.9)
        out = _u8(_f(out) * (1 - pink[..., None] * (1 - np.array(INK['pink'], np.float32) / 255)))  # multiply
        return grain(out, 8, seed)
    if style == 'ink':          # black ink on white paper, hard contrast
        inv = duotone(a, INK['white'], INK['black'], contrast=3.0)
        out = mix(np.full_like(a, INK['white']), inv, m)
        out = halftone(out, 5, 45, INK['black'], INK['white'], 1.0) if rnd.random() < 0.5 else out
        return speckle(grain(out, 10, seed), 0.002, INK['black'], seed)
    if style == 'acid':         # posterised channel-swapped rainbow with smear rows
        out = posterize(a, 3)[..., list(rnd.choice([(2, 0, 1), (1, 2, 0)]))]
        out = fringe(out, 16)
        for _ in range(3):
            y = rnd.randrange(int(cy - H * 0.2), int(cy + H * 0.2))
            out = smear(out, y, y + rnd.randrange(10, 50), 0)
        return out
    if style == 'rings':        # concentric spider-punk rings behind, cyan subject, red fringe
        bg = np.full_like(a, INK['black'])
        bg = over(bg, rings(W, H, cx, cy, [H * 0.28, H * 0.42, H * 0.56], 46, (INK['green'], INK['blue'], INK['green'])))
        subj = misregister(duotone(a, INK['black'], INK['cyan']), ((10, 0), (0, 0), (0, 0)))
        return mix(bg, subj, m)
    if style == 'meme':         # this ad's palette: deep violet / orange / lavender
        bg = tritone(a, INK['deep'], INK['violet'], INK['orange'])
        bg = over(bg, starburst(W, H, cx, cy, H * 0.2, H * 0.8, 16, INK['orange'], INK['deep'], 12, seed))
        subj = fringe(duotone(a, INK['deep'], INK['lavender'], contrast=1.4), 8)
        return mix(bg, subj, m)
    if style == 'blk':          # this ad's MG palette (2026-12): black field, lime starburst, orange dots, b/w subject
        bg = np.full_like(a, INK['black'])
        bg = over(bg, starburst(W, H, cx, cy, H * 0.22, H * 0.95, 18, INK['lime'], INK['black'], 14, seed))
        bg = mix(bg, np.full_like(a, INK['orange']), dots_alpha(np.full((H, W), 0.22, np.float32), 18, 30) * 0.8)
        subj = fringe(duotone(a, INK['black'], INK['white'], contrast=1.5), 8)
        return mix(bg, subj, m)
    raise ValueError(style)


def ghost(a, k=0.75):
    """drop to a dim red/blue double image (between universes)"""
    g = _u8(_f(misregister(a, ((-10, 0), (0, 0), (10, 0)))) * (1 - k))
    g[..., 1] = (g[..., 1] * 0.35).astype(np.uint8)
    return g


def type_crop(a, cx, cy, scale=4.0, cell=9, d=10):
    """extreme crop into letters, filled with grey halftone and RGB edge fringe (the 'MAT' frames)"""
    z = crop_zoom(a, scale, cx, cy)
    m = auto_mask(z, grow=1, feather=0.8)
    fill = halftone(np.full_like(z, 140), cell, 45, (150, 150, 150), (225, 225, 225), 1.0)
    out = mix(np.full_like(z, INK['black']), fill, m)
    edge = np.zeros_like(z)
    edge[..., 1] = _u8(np.roll(m, -d, 1) * 255)
    edge[..., 0] = _u8(np.roll(m, d, 1) * 255)
    out = np.maximum(out, _u8(_f(edge) * (1 - m[..., None])))
    return out


def push_in(a, u, cx=None, cy=None, max_scale=28.0, cell=7):
    """SONY move: push into the print dots. u 0→1. Dots appear, go colour, bloom to white."""
    s = 1 + (max_scale - 1) * (u ** 2.2)
    z = crop_zoom(a, s, cx, cy)
    c = cell * s ** 0.85
    mono = halftone_rgb(np.repeat(lum(z)[..., None] * 255, 3, -1).astype(np.uint8), c, (45, 45, 45), 'black')
    col = halftone_rgb(z, c, (15, 75, 45), 'black')
    tint = np.array([0.55, 1.0, 0.65], np.float32)            # greenish screen dots, like the ref
    out = mix(_u8(_f(mono) * tint), col, np.clip((u - 0.45) / 0.3, 0, 1))
    out = mix(z, out, min(1.0, u / 0.3))                      # starts exactly on the source frame
    if u > 0.65:                                              # dots balloon into pastel bubbles
        k = (u - 0.65) / 0.35
        out = mix(out, np.asarray(Image.fromarray(out).filter(ImageFilter.GaussianBlur(4 + 30 * k))), k)
        out = mix(out, np.full_like(out, INK['white']), np.clip((k - 0.35) / 0.65, 0, 1) ** 1.5)
    return out


# ── demo ────────────────────────────────────────────────────────────────────
def demo(src, out_dir, fps=24):
    """4 s showcase on any logo frame: hold → hops → type crop → hops → ghost → push-in bloom"""
    a = load(src)
    H, W = a.shape[:2]
    m = auto_mask(a)
    ys, xs = np.nonzero(m > 0.5)
    cx, cy = (xs.mean(), ys.mean()) if len(xs) else (W / 2, H / 2)
    os.makedirs(out_dir, exist_ok=True)
    plan = (['hold'] * 10 + ['comic', 'comic', 'hold', 'hold', 'punk', 'punk', 'punk'] + ['hold'] * 8 +
            ['crop'] * 6 + ['hold'] * 4 + ['riso', 'riso', 'hold', 'rings', 'rings', 'acid'] + ['hold'] * 6 +
            ['ink', 'ink', 'ghost', 'ghost', 'ghost'] + ['hold'] * 6 + [f'push{i}' for i in range(26)])
    for i, step in enumerate(plan[: 4 * fps]):
        if step == 'hold':
            f = grain(a, 5, i)
        elif step == 'crop':
            f = type_crop(a, cx - W * 0.06, cy + H * 0.08, 3.6 + 0.08 * plan[:i].count('crop'))
        elif step == 'ghost':
            f = ghost(a, 0.7)
        elif step.startswith('push'):
            f = push_in(a, int(step[4:]) / 25, cx, cy)
        else:
            f = hop(a, step, seed=i, mask=m, cx=cx, cy=cy)
        save(f, os.path.join(out_dir, f'{i + 1:04d}.png'))
    print('demo →', out_dir)


def _rng_frames(s):
    a, _, b = s.partition('-')
    return list(range(int(a), int(b or a) + 1))


def apply(frames_dir, plan_path):
    """apply a plan file to rendered PNG frames, in place. One op per line:

        # frames   op       options
        12-13      comic    seed=3          # any style in STYLES (hop); mask is auto
        27-32      crop     cx=700 cy=560 scale=3.6 grow=0.08
        44-46      ghost    k=0.7
        50         fringe   d=12
        60-85      push     cx=960 cy=520   # source = first frame of the range (frozen), u 0→1
        90-91      duotone  dark=black light=magenta
        92         halftone cell=12

    Lines are applied top to bottom; later lines see earlier results.
    """
    for line in open(plan_path):
        line = line.split('#', 1)[0].strip()
        if not line:
            continue
        parts = line.split()
        fr, op = _rng_frames(parts[0]), parts[1]
        kv = dict(p.split('=', 1) for p in parts[2:])
        num = lambda k, d=None: float(kv[k]) if k in kv else d
        path = lambda f: os.path.join(frames_dir, f'{f:04d}.png')
        first = load(path(fr[0]))
        for j, f in enumerate(fr):
            a = load(path(f))
            if op in STYLES:
                out = hop(a, op, seed=int(num('seed', f)), cx=num('cx'), cy=num('cy'))
            elif op == 'crop':
                out = type_crop(a, num('cx', a.shape[1] / 2), num('cy', a.shape[0] / 2), num('scale', 3.6) + num('grow', 0.0) * j)
            elif op == 'ghost':
                out = ghost(a, num('k', 0.7))
            elif op == 'fringe':
                out = fringe(a, int(num('d', 10)))
            elif op == 'push':
                out = push_in(first, j / max(1, len(fr) - 1), num('cx'), num('cy'), num('max', 28.0))
            elif op == 'duotone':
                out = duotone(a, INK[kv.get('dark', 'black')], INK[kv.get('light', 'white')], contrast=num('contrast', 1.0))
            elif op == 'halftone':
                out = halftone_rgb(a, num('cell', 10), on=kv.get('on', 'black'))
            else:
                raise ValueError(f'unknown op {op!r} in: {line}')
            save(out, path(f))
        print(f'{parts[0]:>9} {op}')


if __name__ == '__main__':
    import sys
    if len(sys.argv) == 4 and sys.argv[1] == 'demo':
        demo(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 4 and sys.argv[1] == 'apply':
        apply(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
