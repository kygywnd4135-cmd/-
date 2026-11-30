import { create } from 'zustand'

/** 사전질문 진행 상태 — 작은 화면(단계 표시)과 큰 화면(질문 카드)이 함께 본다 */
interface PrequestionState {
  step: number
  /** 1 = 다음으로, -1 = 이전으로 (카드 넘김 방향) */
  dir: 1 | -1
  /** 고른 답 (말로 답했으면 'voice', 건너뛰었으면 null) */
  answers: (string | null)[]
  start(): void
  answer(value: string | null): void
  prev(): void
}

export const usePrequestion = create<PrequestionState>((set) => ({
  step: 0,
  dir: 1,
  answers: [],
  start: () => set({ step: 0, dir: 1, answers: [] }),
  answer: (value) =>
    set((s) => {
      const answers = [...s.answers]
      answers[s.step] = value
      return { answers, step: s.step + 1, dir: 1 }
    }),
  prev: () => set((s) => ({ step: Math.max(0, s.step - 1), dir: -1 })),
}))
