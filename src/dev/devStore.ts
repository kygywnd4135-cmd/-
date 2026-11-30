import { create } from 'zustand'

interface DevSettings {
  /** 손가락 위치를 동그라미로 표시 (시연 녹화용) */
  showTouches: boolean
  /** 화면 경계와 크기 표시 */
  showOutlines: boolean
  /** 화면 꺼짐 방지 */
  keepAwake: boolean
}

interface DevState extends DevSettings {
  panelOpen: boolean
  set(partial: Partial<DevState>): void
  togglePanel(): void
}

const KEY = 'sticard.dev'
const defaults: DevSettings = { showTouches: false, showOutlines: false, keepAwake: true }

function load(): DevSettings {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults
  } catch {
    return defaults
  }
}

export const useDev = create<DevState>((set) => ({
  ...load(),
  panelOpen: false,
  set: (partial) => set(partial),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
}))

useDev.subscribe((s) => {
  try {
    const settings: DevSettings = {
      showTouches: s.showTouches,
      showOutlines: s.showOutlines,
      keepAwake: s.keepAwake,
    }
    localStorage.setItem(KEY, JSON.stringify(settings))
  } catch {
    // 개인정보 보호 모드 등 — 저장 못 해도 동작에는 문제 없음
  }
})
