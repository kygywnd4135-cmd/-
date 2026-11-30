import type { CardId } from '../../cards/cards'
import type { FigmaCrop } from '../../stickers'

/**
 * Figma "본체 - 메인로비" (1500:9782, 639×750) 의 콜라주 값.
 * 위치는 모두 요소 "중심" 좌표 (design px), rotate 는 CSS 각도(시계 방향 +).
 */

export interface BoardCard {
  id: CardId
  /** 카드 흰 바탕 너비 — 큰 카드(437)를 이만큼 줄여서 쓴다 */
  width: number
  cx: number
  cy: number
  rotate: number
}

export interface BoardSticker {
  stickerId: string
  crop: FigmaCrop
  /** 회전 전 이미지 상자 크기 */
  w: number
  h: number
  cx: number
  cy: number
  rotate: number
}

export interface BoardBalloon {
  text: string
  color: string
  textColor: string
  /** 뾰족한 모서리 — 'bl' 왼쪽 아래 / 'br' 오른쪽 아래 */
  tail: 'bl' | 'br'
  w: number
  h: number
  cx: number
  cy: number
  rotate: number
  fontSize: number
  fontWeight: number
  shadow: string
}

export const BOARD_CARDS: Record<'keycap' | 'butter' | 'rabbit', BoardCard> = {
  keycap: { id: 'keycap', width: 202.61, cx: 587.32, cy: 170.01, rotate: 12.13 },
  butter: { id: 'butter', width: 243.03, cx: 314.17, cy: 405.33, rotate: -2.93 },
  rabbit: { id: 'rabbit', width: 269, cx: -13.13, cy: 231.99, rotate: 9.55 },
}

export const BOARD_STICKERS: Record<'crush' | 'dizzy' | 'oops' | 'hyped' | 'sleepy', BoardSticker> = {
  crush: {
    stickerId: 'rabbit-crush',
    crop: { tx: 0.3379, ty: 0, sx: 0.2864, sy: 0.3011 },
    w: 143.66,
    h: 201.41,
    cx: -4.71,
    cy: 667.4,
    rotate: 18.67,
  },
  dizzy: {
    stickerId: 'emotion-dizzy',
    crop: { tx: 0.3887, ty: 0.5279, sx: 0.2212, sy: 0.166 },
    w: 238.47,
    h: 238.66,
    cx: 403.45,
    cy: 708.52,
    rotate: -14.59,
  },
  oops: {
    stickerId: 'emotion-oops',
    crop: { tx: 0.6979, ty: 0.544, sx: 0.2413, sy: 0.1377 },
    w: 172.1,
    h: 130.93,
    cx: 255.51,
    cy: 40.53,
    rotate: 9.32,
  },
  hyped: {
    stickerId: 'typo-so-hyped',
    crop: { tx: 0.2638, ty: 0.0729, sx: 0.2412, sy: 0.1884 },
    w: 101.17,
    h: 79.04,
    cx: 60.22,
    cy: 642.64,
    rotate: 0,
  },
  sleepy: {
    stickerId: 'emotion-sleepy',
    crop: { tx: 0.0799, ty: 0.5399, sx: 0.1936, sy: 0.1398 },
    w: 89,
    h: 86,
    cx: 613.5,
    cy: 331,
    rotate: 0,
  },
}

const COLOR_SHADOW = '0 0 4px rgba(0, 0, 0, 0.25)'

export const BOARD_BALLOONS: Record<'bro' | 'record' | 'best' | 'sweet', BoardBalloon> = {
  bro: {
    text: '정말 멋져 Bro',
    color: '#606060',
    textColor: '#ffffff',
    tail: 'bl',
    w: 133.98,
    h: 36,
    cx: 168.51,
    cy: 180.92,
    rotate: -6.01,
    fontSize: 14.5,
    fontWeight: 600,
    shadow: COLOR_SHADOW,
  },
  record: {
    text: '11.28의 기록',
    color: '#ff4db6',
    textColor: '#ffffff',
    tail: 'bl',
    w: 133.98,
    h: 36,
    cx: 472.33,
    cy: 383.57,
    rotate: 3.51,
    fontSize: 14.5,
    fontWeight: 600,
    shadow: COLOR_SHADOW,
  },
  best: {
    text: '이날은 최고였어!',
    color: '#484aff',
    textColor: '#ffffff',
    tail: 'bl',
    w: 133.98,
    h: 36,
    cx: 543.31,
    cy: 553.24,
    rotate: -1.06,
    fontSize: 14.5,
    fontWeight: 500,
    shadow: '0 0 8px rgba(0, 0, 0, 0.4)',
  },
  sweet: {
    text: '달달한게 땡기던 날',
    color: '#ffffff',
    textColor: '#404040',
    tail: 'br',
    w: 165,
    h: 40,
    cx: 488.5,
    cy: 421,
    rotate: 0,
    fontSize: 15.5,
    fontWeight: 600,
    shadow: '0 4px 4px rgba(0, 0, 0, 0.25)',
  },
}

/** 화면에 똑바로 놓인 상자 (left, top, 크기) + 자기 중심 기준 회전 */
export interface BoardBox {
  left: number
  top: number
  w: number
  h: number
  rotate: number
}

/** 보라 카드 (Rectangle 1954138871) + 점무늬 글씨 두 조각 + 왼쪽 위 검은 동그라미 */
export const BOARD_PURPLE = {
  w: 228,
  h: 240,
  cx: 633.47,
  cy: 599.24,
  rotate: -10.8,
  color: '#abacff',
  radius: 19,
  textA: { left: 596.07, top: 541, w: 81.68, h: 60.66, rotate: 0 },
  textB: { left: 558, top: 606.44, w: 190.88, h: 70.56, rotate: 0 },
  dot: { left: 520, top: 510, w: 37, h: 37, rotate: 0 },
} as const

/** 눈알 스티커 — 벡터 두 조각, 둘 다 13.71° (큰 조각 중심이 스티커 중심) */
export const BOARD_EYES = {
  w: 77.46,
  h: 71.98,
  cx: 405.43 + 77.46 / 2,
  cy: 114.31 + 71.98 / 2,
  rotate: 13.71,
  pupil: { left: 406.36, top: 128.66, w: 29.31, h: 40.3, rotate: 13.71 },
} as const

/**
 * 본체 콜라주 = 처음부터 붙어 있는 스티커들 (Figma 레이어 순서, 아래 → 위).
 * 사용자가 붙인 것과 똑같이 옮기기·크기·회전·지우기가 된다.
 */
export type BoardPiece =
  | { id: string; kind: 'card'; data: BoardCard }
  | { id: string; kind: 'sticker'; data: BoardSticker }
  | { id: string; kind: 'balloon'; data: BoardBalloon }
  | { id: string; kind: 'purple'; data: typeof BOARD_PURPLE }
  | { id: string; kind: 'eyes'; data: typeof BOARD_EYES }

export const BOARD_PIECES: BoardPiece[] = [
  { id: 'card-keycap', kind: 'card', data: BOARD_CARDS.keycap },
  { id: 'card-butter', kind: 'card', data: BOARD_CARDS.butter },
  { id: 'sticker-crush', kind: 'sticker', data: BOARD_STICKERS.crush },
  { id: 'sticker-dizzy', kind: 'sticker', data: BOARD_STICKERS.dizzy },
  { id: 'sticker-oops', kind: 'sticker', data: BOARD_STICKERS.oops },
  { id: 'purple', kind: 'purple', data: BOARD_PURPLE },
  { id: 'balloon-best', kind: 'balloon', data: BOARD_BALLOONS.best },
  { id: 'eyes', kind: 'eyes', data: BOARD_EYES },
  { id: 'sticker-hyped', kind: 'sticker', data: BOARD_STICKERS.hyped },
  { id: 'balloon-sweet', kind: 'balloon', data: BOARD_BALLOONS.sweet },
  { id: 'sticker-sleepy', kind: 'sticker', data: BOARD_STICKERS.sleepy },
  { id: 'card-rabbit', kind: 'card', data: BOARD_CARDS.rabbit },
  { id: 'balloon-record', kind: 'balloon', data: BOARD_BALLOONS.record },
  { id: 'balloon-bro', kind: 'balloon', data: BOARD_BALLOONS.bro },
]

export const getBoardPiece = (id: string) => BOARD_PIECES.find((p) => p.id === id)

/**
 * 조각 안의 부품 자리 — 조각은 (cx, cy) 를 중심으로 rotate 만큼 돌아가 있으므로,
 * 화면 기준 상자(box)가 원래 자리에 똑같이 보이도록 조각 안쪽 좌표·회전으로 바꾼다.
 * (w, h) 는 조각 상자 크기 — 결과 left/top 은 그 상자의 왼쪽 위 기준
 */
export function placeInPiece(box: BoardBox, piece: { cx: number; cy: number; rotate: number; w: number; h: number }) {
  const dx = box.left + box.w / 2 - piece.cx
  const dy = box.top + box.h / 2 - piece.cy
  const a = (-piece.rotate * Math.PI) / 180
  const lx = dx * Math.cos(a) - dy * Math.sin(a)
  const ly = dx * Math.sin(a) + dy * Math.cos(a)
  const rotate = box.rotate - piece.rotate
  return {
    left: piece.w / 2 + lx - box.w / 2,
    top: piece.h / 2 + ly - box.h / 2,
    width: box.w,
    height: box.h,
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
  }
}

/** 사용자가 붙이는 요소 크기 */
export const PLACE_SIZE = {
  /** 스티커: 잘라낸 원본 픽셀 × 이 값 (Figma 본체 스티커들과 비슷한 크기) */
  stickerScale: 0.62,
  /** 카드 흰 바탕 너비 */
  cardWidth: 230,
  /** 붙일 때 살짝 기울이는 최대 각도 (콜라주 느낌) */
  tilt: { sticker: 12, card: 8, balloon: 6 },
} as const
