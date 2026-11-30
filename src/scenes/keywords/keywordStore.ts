import { create } from 'zustand'

/** 오늘의 키워드 화면들 사이에서 함께 쓰는 상태 */
interface KeywordState {
  /** 눌러서 상세로 연 동그라미 */
  openId: string | null
  /** 상세에서 돌아올 때 동그라미들이 그 자리에 그대로 있도록 (다시 떨어지지 않게) */
  returning: boolean
  open(id: string): void
  consumeReturning(): boolean
}

export const useKeywords = create<KeywordState>((set, get) => ({
  openId: 'shaky',
  returning: false,
  open: (openId) => set({ openId, returning: true }),
  consumeReturning: () => {
    const r = get().returning
    if (r) set({ returning: false })
    return r
  },
}))
