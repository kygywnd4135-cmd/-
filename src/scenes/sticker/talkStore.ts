import { create } from 'zustand'

/** 주인공에게 해 준 말 — 다음 단계에서 이 말에 따라 스티커 모양이 달라진다 */
interface TalkState {
  message: string
  setMessage(message: string): void
}

export const useTalk = create<TalkState>((set) => ({
  message: '',
  setMessage: (message) => set({ message }),
}))
