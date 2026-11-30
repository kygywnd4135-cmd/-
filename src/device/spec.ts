/**
 * 기기 사양 — 원래는 작은 화면(위) + 큰 화면(아래) 두 개가 달린 전용 기기.
 * 아이패드 한 대에 두 화면을 위아래로 쌓아 보여 준다.
 *
 * 모든 화면 코드는 Figma 프레임 크기(design px)를 그대로 쓴다.
 * 아이패드 화면에 맞추는 확대·축소는 DeviceStage 가 통째로 처리한다.
 */
export const SCREEN_SIZE = {
  small: { width: 639, height: 252 }, // Figma "메인 로비" 계열 프레임
  main: { width: 639, height: 750 }, // Figma "본체 - …" 계열 프레임
} as const

export type ScreenId = keyof typeof SCREEN_SIZE

/** 두 화면 사이 간격 (design px) */
export const SCREEN_GAP = 24

export const STAGE_SIZE = {
  width: Math.max(SCREEN_SIZE.small.width, SCREEN_SIZE.main.width),
  height: SCREEN_SIZE.small.height + SCREEN_GAP + SCREEN_SIZE.main.height,
} as const

/** 스테이지 안에서 각 화면의 왼쪽 위 좌표 (design px) */
export const SCREEN_ORIGIN: Record<ScreenId, { x: number; y: number }> = {
  small: { x: 0, y: 0 },
  main: { x: 0, y: SCREEN_SIZE.small.height + SCREEN_GAP },
}

/** 뷰포트 가장자리 여백 (CSS px, 안전 영역 바깥) */
export const VIEWPORT_MARGIN = 12
