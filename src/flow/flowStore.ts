import { create } from 'zustand'
import { DEFAULT_SCENE, isSceneId, type SceneId } from './sceneIds'

/**
 * 화면 이동 상태.
 * - go('scene-id')  : 다음 화면으로
 * - back()          : 이전 화면으로
 * - reset()         : 처음(메인 로비)으로
 * 현재 화면은 주소의 #/scene-id 에도 기록되어, 새로고침해도 같은 화면에서 시작한다.
 */
interface FlowState {
  /** 지나온 화면들. 마지막 원소가 현재 화면 */
  history: SceneId[]
  /** 1 = 앞으로, -1 = 뒤로 (전환 애니메이션 방향) */
  direction: 1 | -1
  go(id: SceneId, options?: { replace?: boolean }): void
  back(): void
  reset(to?: SceneId): void
}

const MAX_HISTORY = 50

function readHash(): SceneId | null {
  const id = window.location.hash.replace(/^#\/?/, '')
  return isSceneId(id) ? id : null
}

function writeHash(id: SceneId) {
  const next = `#/${id}`
  if (window.location.hash !== next) window.history.replaceState(null, '', next)
}

export const useFlow = create<FlowState>((set) => ({
  history: [readHash() ?? DEFAULT_SCENE],
  direction: 1,
  go: (id, options) =>
    set((s) => {
      if (s.history[s.history.length - 1] === id) return s
      const base = options?.replace ? s.history.slice(0, -1) : s.history
      return { history: [...base, id].slice(-MAX_HISTORY), direction: 1 }
    }),
  back: () =>
    set((s) => (s.history.length > 1 ? { history: s.history.slice(0, -1), direction: -1 } : s)),
  reset: (to = DEFAULT_SCENE) => set({ history: [to], direction: -1 }),
}))

export function currentScene(history: SceneId[]): SceneId {
  return history[history.length - 1]
}

/** 현재 화면 ID */
export function useCurrentScene(): SceneId {
  return useFlow((s) => currentScene(s.history))
}

writeHash(currentScene(useFlow.getState().history))
useFlow.subscribe((s) => writeHash(currentScene(s.history)))

// 주소창에서 #/scene-id 를 직접 바꿨을 때
window.addEventListener('hashchange', () => {
  const id = readHash()
  if (id) useFlow.getState().go(id)
})
