#!/usr/bin/env python3
"""
Figma 스티커 시트를 스티커 한 장씩 잘라 src/stickers/images/ 에 저장하고
src/stickers/stickers.generated.ts (목록 + 크기)를 만든다.

  python3 scripts/slice-stickers.py

- 원본 시트: design/sticker-sheets/*.png (Figma 의 원본 이미지 그대로)
- 픽셀은 손대지 않고 잘라내기만 한다 (각 스티커의 테두리 기준으로 여백 PAD px).
- 필요: Pillow, numpy
"""
from __future__ import annotations

import json
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ROOT / "design" / "sticker-sheets"
OUT_DIR = ROOT / "src" / "stickers" / "images"
OUT_TS = ROOT / "src" / "stickers" / "stickers.generated.ts"

PAD = 6  # 잘라낸 스티커 둘레 여백 (원본 px)
ALPHA_MIN = 128  # 이 값 이상이면 스티커 픽셀로 본다
BLOCK = 4  # 영역 찾기용 축소 배율

# 시트별: (파일, 열 수, 행 수, 팽창 칸 수, [(id, 이름), ...] — 왼쪽 위부터 가로 순서)
# 팽창 칸 수: 가까운 조각을 한 스티커로 묶는 정도. 스티커끼리 붙어 있는 시트는 0.
PACKS = {
    "emotion": (
        "emotion-12.png",  # Figma: 여유롭게 배치된 12가지 감정 스티커
        3,
        4,
        1,
        [
            ("good-mood", "good mood"),
            ("ugh", "ugh"),
            ("hug", "꼭 안은 하트"),
            ("feeling-blue", "feeling blue"),
            ("angry", "화났어"),
            ("do-not-disturb", "do not disturb"),
            ("sleepy", "졸린 달"),
            ("dizzy", "어질어질"),
            ("oops", "oops"),
            ("puzzled", "갸우뚱"),
            ("cheer", "신난 별"),
            ("finally", "finally"),
        ],
    ),
    "typo": (
        "typo-16.png",  # Figma: 형광 감정 타이포 스티커 16종
        4,
        4,
        1,
        [
            ("best-mood", "기분 최고"),
            ("so-hyped", "SO HYPED"),
            ("flutter", "설렘 주의"),
            ("wow", "WOW!"),
            ("overthinking", "OVERTHINKING"),
            ("pounding", "두근두근"),
            ("nervous", "긴장"),
            ("reality-check", "현타"),
            ("feeling-blue", "FEELING BLUE"),
            ("charging", "충전 중"),
            ("nope", "NOPE."),
            ("thrilled", "짜릿해"),
            ("at-ease", "AT EASE"),
            ("joy", "100% JOY"),
            ("alone-mode", "혼자 모드"),
            ("relieved", "후련해!"),
        ],
    ),
    "rabbit": (
        "rabbit-12.png",  # Figma: 네온 그래픽 감정 토끼 스티커 12종
        3,
        4,
        0,
        [
            ("hyped", "HYPED!"),
            ("crush", "CRUSH"),
            ("nope", "NOPE."),
            ("whew", "WHEW"),
            ("uh-oh", "UH OH"),
            ("low-battery", "LOW BATTERY"),
            ("lets-go", "LET'S GO"),
            ("over-it", "OVER IT"),
            ("giddy", "GIDDY"),
            ("grrr", "GRRR!"),
            ("what-if", "WHAT IF?"),
            ("bliss", "BLISS"),
        ],
    ),
}


def label_components(mask: np.ndarray) -> tuple[np.ndarray, int]:
    """4-이웃 연결 영역 라벨링 (작은 해상도에서 사용)"""
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    n = 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if labels[y0, x0]:
            continue
        n += 1
        labels[y0, x0] = n
        q = deque([(y0, x0)])
        while q:
            y, x = q.popleft()
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not labels[ny, nx]:
                    labels[ny, nx] = n
                    q.append((ny, nx))
    return labels, n


def dilate(mask: np.ndarray, r: int) -> np.ndarray:
    out = mask.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            out |= np.roll(np.roll(mask, dy, axis=0), dx, axis=1)
    return out


def slice_sheet(pack: str, filename: str, cols: int, rows: int, grow: int, names: list[tuple[str, str]]):
    img = Image.open(SHEETS / filename).convert("RGBA")
    rgba = np.array(img)
    H, W = rgba.shape[:2]
    alpha = rgba[:, :, 3] >= ALPHA_MIN

    # 축소한 마스크에서 영역 찾기
    hb, wb = -(-H // BLOCK), -(-W // BLOCK)
    padded = np.zeros((hb * BLOCK, wb * BLOCK), dtype=bool)
    padded[:H, :W] = alpha
    low = padded.reshape(hb, BLOCK, wb, BLOCK).any(axis=(1, 3))
    labels, n = label_components(dilate(low, grow) if grow else low)

    comps = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(labels == i)
        comps.append(
            {
                "id": i,
                "area": len(ys),
                "box": (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1),
                "c": (xs.mean() * BLOCK, ys.mean() * BLOCK),
            }
        )

    results = []
    cw, ch = W / cols, H / rows
    for idx, (sid, name) in enumerate(names):
        col, row = idx % cols, idx // cols
        in_cell = [
            c for c in comps if col * cw <= c["c"][0] < (col + 1) * cw and row * ch <= c["c"][1] < (row + 1) * ch
        ]
        main = max(in_cell, key=lambda c: c["area"])
        mx0, my0, mx1, my1 = main["box"]
        keep = [main]
        # 반짝이·물방울처럼 떨어져 있는 조각: 충분히 크고 본체 가까이에 있는 것만 포함
        for c in in_cell:
            if c is main or c["area"] < max(25, main["area"] * 0.01):
                continue
            x0, y0, x1, y1 = c["box"]
            gap = max(mx0 - x1, x0 - mx1, my0 - y1, y0 - my1, 0)
            if gap <= 6:
                keep.append(c)

        sel = np.isin(labels, [c["id"] for c in keep])
        sel_full = np.repeat(np.repeat(sel, BLOCK, axis=0), BLOCK, axis=1)[:H, :W] & alpha
        ys, xs = np.nonzero(sel_full)
        x0, y0 = int(max(0, xs.min() - PAD)), int(max(0, ys.min() - PAD))
        x1, y1 = int(min(W, xs.max() + 1 + PAD)), int(min(H, ys.max() + 1 + PAD))

        crop = img.crop((x0, y0, x1, y1))

        # 사각형으로 자르면 바로 옆 스티커 조각이 모서리에 걸릴 수 있다 → 그 부분만 투명하게.
        # (이 스티커 자신의 픽셀은 건드리지 않는다)
        keep_ids = {c["id"] for c in keep}
        neighbor_ids = [c["id"] for c in comps if c["id"] not in keep_ids and c["area"] >= main["area"] * 0.2]
        if neighbor_ids:
            near = dilate(np.isin(labels, neighbor_ids), 1) & ~dilate(sel, 1)
            near_full = np.repeat(np.repeat(near, BLOCK, axis=0), BLOCK, axis=1)[:H, :W][y0:y1, x0:x1]
            if near_full.any():
                arr = np.array(crop)
                arr[near_full, 3] = 0
                crop = Image.fromarray(arr)
        file = f"{pack}-{sid}.png"
        crop.save(OUT_DIR / file, optimize=True)
        results.append(
            {
                "id": f"{pack}-{sid}",
                "pack": pack,
                "name": name,
                "file": file,
                "width": x1 - x0,
                "height": y1 - y0,
                "sheetRect": [x0, y0, x1 - x0, y1 - y0],
                "sheetSize": [W, H],
            }
        )
        print(f"  {file:32s} {x1 - x0:4d}×{y1 - y0:<4d}  parts={len(keep)}")
    return results


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("*.png"):
        old.unlink()
    all_items = []
    for pack, (filename, cols, rows, grow, names) in PACKS.items():
        print(f"{pack}: {filename}")
        all_items += slice_sheet(pack, filename, cols, rows, grow, names)

    body = ",\n".join("  " + json.dumps(it, ensure_ascii=False) for it in all_items)
    OUT_TS.write_text(
        "// 자동 생성 파일 — scripts/slice-stickers.py 를 다시 실행해서 갱신한다. 직접 고치지 말 것.\n"
        "import type { StickerSource } from './types'\n\n"
        f"export const STICKER_SOURCES: StickerSource[] = [\n{body},\n]\n",
        encoding="utf-8",
    )
    print(f"\n{len(all_items)} stickers → {OUT_DIR.relative_to(ROOT)}, {OUT_TS.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
