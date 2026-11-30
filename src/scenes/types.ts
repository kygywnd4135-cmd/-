import type { ComponentType } from 'react'
import type { SceneId } from '../flow/sceneIds'

export type Section = 'sticker' | 'keyword' | 'episode' | 'dev'

export const SECTION_LABEL: Record<Section, string> = {
  sticker: 'Sticker',
  keyword: "Today's Keyword",
  episode: "Today's Episode",
  dev: 'Dev',
}

export interface SceneProps {
  scene: SceneDef
}

/**
 * 화면 하나 = 작은 화면(Small) + 큰 화면(Main) 한 쌍.
 * Small 을 비워 두면 작은 화면은 직전 화면의 내용을 그대로 유지한다
 * (Figma 에서 작은 화면이 따로 없는 프레임들).
 */
export interface SceneDef {
  id: SceneId
  title: string
  section: Section
  /** Figma 노드 ID — 구현할 때 이 노드를 기준으로 맞춘다 */
  figma: { small?: string; main?: string }
  /** 기본 다음 화면 (임시 진행 버튼·키보드 → 에 사용) */
  next?: SceneId
  Small?: ComponentType<SceneProps>
  Main: ComponentType<SceneProps>
}
