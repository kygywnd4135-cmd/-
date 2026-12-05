#!/usr/bin/env python3
"""Spider-Verse style digital glitch over a few frames (post-process on rendered PNGs).

    python3 glitch.py frames/ --frames 80-86 [--seed 7] [--amount 1.0] [--out frames/]

What one glitch frame does (from the reference title glitch, 6-8 frames at 24-30 fps):
  * horizontal slices shifted sideways (wrap-around), some with RGB channels split apart
  * a few slices posterised / channel-swapped into acid colours
  * 1-2 diagonal hatch bars ("tape" stripes) in a colour sampled from the frame
  * blocks copied from the previous frame at an offset (datamosh smear)
The envelope ramps 0.45 → 1 → 0.6 across the range so it hits hardest in the middle;
pass the frames around a cut so the glitch hides the edit.
Deterministic: same seed → same glitch.
"""
import argparse
import os
import numpy as np
from PIL import Image


def frames_arg(s):
    out = []
    for part in s.split(','):
        if '-' in part:
            a, b = map(int, part.split('-'))
            out += list(range(a, b + 1))
        else:
            out.append(int(part))
    return out


def hatch(h, w, period=14, thick=6):
    y, x = np.mgrid[0:h, 0:w]
    return ((x + y) % period) < thick


def glitch(img, prev, rnd, k):
    a = img.copy()
    H, W, _ = a.shape
    # 1. slice displacement (+ RGB split on some slices)
    y = 0
    while y < H:
        h = int(rnd.choice([4, 8, 14, 24, 40, 70, 110]))
        if rnd.random() < 0.55 * k:
            dx = int(rnd.uniform(-1, 1) * 220 * k)
            sl = np.roll(a[y:y + h], dx, axis=1)
            if rnd.random() < 0.5:
                s = int(rnd.uniform(8, 30) * k)
                sl[..., 0] = np.roll(sl[..., 0], s, axis=1)
                sl[..., 2] = np.roll(sl[..., 2], -s, axis=1)
            a[y:y + h] = sl
        y += h
    # 2. acid slices: channel swap / posterise
    for _ in range(int(3 * k) + 1):
        y0 = rnd.randrange(0, H - 20); h = rnd.randrange(10, 90)
        sl = a[y0:y0 + h]
        if rnd.random() < 0.5:
            sl[:] = sl[..., list(rnd.choice([(2, 0, 1), (1, 2, 0), (2, 1, 0)]))]
        else:
            sl[:] = (sl // 64) * 85
    # 3. hatch tape bars
    for _ in range(rnd.choice([1, 1, 2])):
        y0 = rnd.randrange(int(H * 0.15), int(H * 0.85)); h = rnd.randrange(14, 34)
        col = img[rnd.randrange(H), rnd.randrange(W)].astype(np.int32)
        col = np.clip((col - col.min()) * 255 / max(1, col.max() - col.min()), 0, 255).astype(np.uint8)  # saturate
        m = hatch(h, W)
        band = a[y0:y0 + h]
        band[m] = col
        band[~m] = band[~m] // 3
    # 4. datamosh blocks from the previous frame
    if prev is not None:
        for _ in range(int(4 * k)):
            bw, bh = rnd.randrange(80, 420), rnd.randrange(30, 160)
            x0, y0 = rnd.randrange(0, W - bw), rnd.randrange(0, H - bh)
            ox, oy = rnd.randrange(-60, 61), rnd.randrange(-20, 21)
            sx, sy = np.clip(x0 + ox, 0, W - bw), np.clip(y0 + oy, 0, H - bh)
            a[y0:y0 + bh, x0:x0 + bw] = prev[sy:sy + bh, sx:sx + bw]
    return a


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('dir')
    ap.add_argument('--frames', required=True, help='1-based PNG numbers, e.g. 80-86 or 80,82,84')
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--amount', type=float, default=1.0)
    ap.add_argument('--out', default=None, help='output dir (default: overwrite in place)')
    o = ap.parse_args()
    out = o.out or o.dir
    os.makedirs(out, exist_ok=True)
    fs = frames_arg(o.frames)
    n = len(fs)
    import random
    prev = None
    for j, f in enumerate(fs):
        p = os.path.join(o.dir, f'{f:04d}.png')
        img = np.asarray(Image.open(p).convert('RGB'))
        u = j / max(1, n - 1)
        env = 0.45 + 0.55 * np.sin(np.pi * min(1.0, u * 1.15)) if n > 1 else 1.0
        rnd = random.Random(o.seed * 1000 + f)
        g = glitch(img, prev, rnd, float(env) * o.amount)
        Image.fromarray(g).save(os.path.join(out, f'{f:04d}.png'))
        prev = img
    print(f'glitched {n} frames → {out}')


if __name__ == '__main__':
    main()
