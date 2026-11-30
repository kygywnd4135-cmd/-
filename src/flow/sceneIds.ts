/**
 * 화면(씬) ID 목록. 순서는 Figma 캔버스 왼쪽 → 오른쪽 순서.
 * 새 화면을 추가하면 여기와 src/scenes/registry.ts 양쪽에 넣는다.
 */
export const SCENE_IDS = [
  'lobby',
  'calendar',
  'keywords',
  'keyword-detail',
  'prequestion',
  'prequestion-done',
  'prequestion-done-2',
  'card-flip',
  'story-intro',
  'story-news',
  'story-voice',
  'sticker-making',
  'sticker-loading',
  'sticker-result',
  'touch-lab',
] as const

export type SceneId = (typeof SCENE_IDS)[number]

export const DEFAULT_SCENE: SceneId = 'lobby'

export function isSceneId(value: string): value is SceneId {
  return (SCENE_IDS as readonly string[]).includes(value)
}
