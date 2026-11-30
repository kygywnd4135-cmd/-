import type { CardId } from '../../cards/cards'
import type { FigmaCrop } from '../../stickers'

/**
 * Figma "메인 로비" 작은 화면 3종 (Sticker 1500:5961 / Card 1500:17547 / Balloon 1500:18020) 의 값.
 * 좌표는 모두 작은 화면(639×252) 기준 design px.
 */

// ── Sticker ─────────────────────────────────────────────

export interface ShelfSticker {
  label: string
  /** 칸 너비 (Figma 124 또는 125) */
  width: number
  stickerId: string
  /** 시트에서 잘라 쓰는 스티커 — 없으면 그림 한 장 (만든 스티커) */
  crop?: FigmaCrop
  /** 칸 안에서 스티커 상자 위치 (회전 전). rotate 는 CSS 각도(시계 방향 +), 상자 중심 기준 */
  box: { x: number; y: number; w: number; h: number; rotate?: number }
}

/** 만든 스티커 칸 — 다른 칸과 같은 너비, 그림 비율(1.2)대로 */
export function madeShelfSticker(stickerId: string): ShelfSticker {
  return { label: '11.30의 스티커', width: 124, stickerId, box: { x: 11, y: 21, w: 102, h: 85 } }
}

/** 스티커 칸 목록 — 첫 칸은 왼쪽으로 94px 가려진 채 시작한다 (Figma 그대로) */
export const SHELF_STICKERS: ShelfSticker[] = [
  {
    label: '10.20의 스티커',
    width: 124,
    stickerId: 'typo-at-ease',
    crop: { tx: 0.0095, ty: 0.7548, sx: 0.2412, sy: 0.1884 },
    box: { x: 11, y: 23, w: 102, h: 80 },
  },
  {
    label: '11.06의 스티커',
    width: 124,
    stickerId: 'typo-so-hyped',
    crop: { tx: 0.2638, ty: 0.0729, sx: 0.2412, sy: 0.1884 },
    box: { x: 11, y: 23, w: 102, h: 80 },
  },
  {
    label: '11.09의 스티커',
    width: 124,
    stickerId: 'emotion-dizzy',
    crop: { tx: 0.3976, ty: 0.5389, sx: 0.1936, sy: 0.1398 },
    box: { x: 19.25, y: 24, w: 89, h: 86 },
  },
  {
    label: '11.15의 스티커',
    width: 125,
    stickerId: 'emotion-finally',
    crop: { tx: 0.6948, ty: 0.7703, sx: 0.2413, sy: 0.1221 },
    box: { x: 6.57, y: 23.6, w: 113.34, h: 76.47, rotate: 8.09 },
  },
  {
    label: '11.18의 기록',
    width: 125,
    stickerId: 'emotion-cheer',
    crop: { tx: 0.377, ty: 0.7527, sx: 0.2413, sy: 0.1455 },
    box: { x: 5.6, y: 16.53, w: 113.34, h: 91.14, rotate: 8.09 },
  },
  {
    label: '11.19의 스티커',
    width: 124,
    stickerId: 'emotion-oops',
    crop: { tx: 0.6998, ty: 0.5454, sx: 0.2413, sy: 0.1393 },
    box: { x: 11.84, y: 32.74, w: 100.94, h: 77.7, rotate: -15 },
  },
  // ↓ 화면 밖 (스크롤하면 보임) — Figma 의 예시 데이터
  {
    label: '11.28의 기록',
    width: 124,
    stickerId: 'emotion-puzzled',
    crop: { tx: 0.0507, ty: 0.7589, sx: 0.2413, sy: 0.1393 },
    box: { x: 8.5, y: 24, w: 107.82, h: 83 },
  },
  {
    label: '11.26의 기록',
    width: 124,
    stickerId: 'emotion-sleepy',
    crop: { tx: 0.0799, ty: 0.5399, sx: 0.1936, sy: 0.1398 },
    box: { x: 19.25, y: 24, w: 89, h: 86 },
  },
  {
    label: '11.28의 기록',
    width: 125,
    stickerId: 'emotion-feeling-blue',
    crop: { tx: 0.0526, ty: 0.3163, sx: 0.2413, sy: 0.1569 },
    box: { x: 9.75, y: 21, w: 103.79, h: 90 },
  },
  {
    label: '11.26의 기록',
    width: 124,
    stickerId: 'emotion-angry',
    crop: { tx: 0.3804, ty: 0.3163, sx: 0.2413, sy: 0.1569 },
    box: { x: 10.5, y: 21, w: 103.79, h: 90 },
  },
  {
    label: '11.26의 기록',
    width: 124,
    stickerId: 'emotion-ugh',
    crop: { tx: 0.3792, ty: 0.0875, sx: 0.2413, sy: 0.1569 },
    box: { x: 10.25, y: 21, w: 103.79, h: 90 },
  },
]

/** 처음 열었을 때 가로 스크롤 위치 (첫 칸이 x = -94 에 오도록) */
export const SHELF_START_SCROLL = 94

// ── Card ────────────────────────────────────────────────

/** 카드 자리 — Figma 카드 흰 바탕의 왼쪽 위 (x, y) 그대로 */
export const SHELF_CARDS: { id: CardId; x: number; y: number }[] = [
  { id: 'rabbit', x: 44, y: 100.23 },
  { id: 'keycap', x: 168.3, y: 100.23 },
  { id: 'butter', x: 292.6, y: 100.84 },
  { id: 'email', x: 416.9, y: 100.84 },
  { id: 'moon', x: 543, y: 101.23 },
]

// ── Balloon ─────────────────────────────────────────────

/** 풍선 색 팔레트 (지름 31) — Figma 위치 그대로 */
export const BALLOON_COLORS: { color: string; x: number; y: number }[] = [
  { color: '#ffffff', x: 490, y: 102 },
  { color: '#606060', x: 533, y: 102 },
  { color: '#000000', x: 576, y: 102 },
  { color: '#ff9090', x: 404, y: 141 },
  { color: '#fdb992', x: 447, y: 141 },
  { color: '#ffe134', x: 490, y: 141 },
  { color: '#66fd91', x: 533, y: 141 },
  { color: '#ff4db6', x: 576, y: 141 },
  { color: '#4b4dff', x: 404, y: 180 },
  { color: '#b9cefd', x: 447, y: 180 },
  { color: '#b58cd9', x: 490, y: 180 },
  { color: '#e4bffd', x: 533, y: 180 },
  { color: '#ff97ca', x: 576, y: 180 },
]
