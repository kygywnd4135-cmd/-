import { create } from 'zustand'
import { DEFAULT_MONTH } from './calendarData'

/** 달력뷰에서 보고 있는 달 — 작은 화면 화살표 / 큰 화면 좌우 넘기기로 바꾼다 */
interface CalendarState {
  year: number
  month: number
  /** 1 = 다음 달로, -1 = 이전 달로 (넘어가는 애니메이션 방향) */
  direction: 1 | -1
  shift(delta: 1 | -1): void
}

export const useCalendar = create<CalendarState>((set) => ({
  ...DEFAULT_MONTH,
  direction: 1,
  shift: (delta) =>
    set((s) => {
      const d = new Date(s.year, s.month - 1 + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() + 1, direction: delta }
    }),
}))
