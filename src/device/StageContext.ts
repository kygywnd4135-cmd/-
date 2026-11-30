import { createContext, useContext } from 'react'

export interface Point {
  x: number
  y: number
}

export interface StageApi {
  /** 현재 배율 (CSS px ÷ design px) */
  getScale(): number
  /** 뷰포트 좌표(clientX/Y) → 스테이지 좌표(design px) */
  clientToStage(clientX: number, clientY: number): Point
  /** 스테이지 루트 엘리먼트 */
  getElement(): HTMLElement | null
}

/** 스테이지 바깥(개발 도구 등)에서 쓰일 때의 기본값: 배율 1 */
const identity: StageApi = {
  getScale: () => 1,
  clientToStage: (x, y) => ({ x, y }),
  getElement: () => null,
}

export const StageContext = createContext<StageApi>(identity)

export function useStage(): StageApi {
  return useContext(StageContext)
}
