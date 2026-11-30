import type { FigmaCrop } from '../../stickers'

/**
 * 달력뷰 데이터 — Figma "달력뷰" 본체 1500:11731 / 모듈 1500:6327 값 그대로.
 *
 * 날짜별로 칸 색과 붙은 스티커를 적는다. 키는 'YYYY-MM-DD'.
 * 스티커 위치(x, y)는 **그 날짜 칸 왼쪽 위 기준** (Figma 에서 칸 위치를 뺀 값) 이라
 * 요일이 바뀌어도 칸을 따라간다.
 */

/** 처음 열었을 때 보여 줄 달 — Figma 가 2026년 11월이라 예시 데이터도 11월에 있다 */
export const DEFAULT_MONTH = { year: 2026, month: 11 }

export interface DaySticker {
  id: string
  /** Figma 이미지 채우기 imageTransform (시트 크롭) */
  crop: FigmaCrop
  /** 칸 왼쪽 위 기준 위치 (회전 전 상자 왼쪽 위, design px) */
  x: number
  y: number
  /** 상자 크기 (회전 전) */
  w: number
  h: number
  /** Figma rotation (도, 반시계 +) */
  rotation?: number
}

export interface DayEntry {
  /** 칸 배경색 — 없으면 기본색 */
  color?: string
  sticker?: DaySticker
}

const crop = (sx: number, tx: number, sy: number, ty: number): FigmaCrop => ({ sx, tx, sy, ty })

export const CALENDAR_ENTRIES: Record<string, DayEntry> = {
  '2026-10-30': {
    color: '#c2e9c1',
    sticker: { id: 'emotion-sleepy', crop: crop(0.193625, 0.079923, 0.13984, 0.539895), x: 10.54, y: 33, w: 67, h: 64 },
  },
  '2026-11-03': {
    color: '#e4bffd',
    sticker: { id: 'emotion-puzzled', crop: crop(0.241279, 0.050706, 0.139307, 0.758853), x: -10.28, y: 19, w: 105, h: 82 },
  },
  '2026-11-06': {
    color: '#c2e9c1',
    sticker: { id: 'typo-so-hyped', crop: crop(0.241206, 0.263819, 0.188442, 0.072864), x: -1.43, y: 33, w: 87, h: 68 },
  },
  '2026-11-09': {
    sticker: { id: 'emotion-dizzy', crop: crop(0.193625, 0.397643, 0.13984, 0.538932), x: -4.57, y: 24, w: 87, h: 84 },
  },
  '2026-11-11': {
    color: '#f9dbbb',
    sticker: { id: 'emotion-angry', crop: crop(0.241279, 0.380447, 0.156918, 0.316267), x: -5, y: 21, w: 101, h: 87 },
  },
  '2026-11-13': {
    color: '#e4bffd',
    sticker: { id: 'emotion-feeling-blue', crop: crop(0.241279, 0.052607, 0.156918, 0.316267), x: -8.43, y: 21, w: 101, h: 88 },
  },
  '2026-11-15': {
    color: '#fed87c',
    sticker: {
      id: 'emotion-finally',
      crop: crop(0.241279, 0.694767, 0.122093, 0.770349),
      x: -9.2,
      y: 20.85,
      w: 110.29,
      h: 74.41,
      rotation: -8.09,
    },
  },
  '2026-11-18': {
    color: '#ffd5ee',
    sticker: {
      id: 'emotion-cheer',
      crop: crop(0.241279, 0.376995, 0.145513, 0.752689),
      x: -1.57,
      y: 4.02,
      w: 110.29,
      h: 88.69,
      rotation: -8.09,
    },
  },
  '2026-11-19': {
    color: '#46c8ff',
    sticker: {
      id: 'emotion-oops',
      crop: crop(0.241279, 0.699813, 0.139307, 0.545376),
      x: -14.24,
      y: 43.07,
      w: 98.22,
      h: 75.61,
      rotation: 15,
    },
  },
  '2026-11-23': { color: '#d0c9cd' },
}

export const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export interface CalendarCell {
  key: string
  year: number
  month: number
  day: number
  /** 보고 있는 달의 날짜인지 (앞뒤 달 날짜는 흐리게) */
  inMonth: boolean
  entry?: DayEntry
}

const pad = (n: number) => String(n).padStart(2, '0')
export const dateKey = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`

/** 일요일 시작 달력 칸 — 앞뒤 달 날짜로 주 단위를 채운다 (4~6줄) */
export function buildMonth(year: number, month: number): CalendarCell[][] {
  const first = new Date(year, month - 1, 1)
  const lead = first.getDay()
  const days = new Date(year, month, 0).getDate()
  const rows = Math.ceil((lead + days) / 7)
  const out: CalendarCell[][] = []
  for (let r = 0; r < rows; r++) {
    const row: CalendarCell[] = []
    for (let c = 0; c < 7; c++) {
      const d = new Date(year, month - 1, 1 - lead + r * 7 + c)
      const y = d.getFullYear()
      const m = d.getMonth() + 1
      const day = d.getDate()
      const key = dateKey(y, m, day)
      row.push({ key, year: y, month: m, day, inMonth: m === month, entry: CALENDAR_ENTRIES[key] })
    }
    out.push(row)
  }
  return out
}
