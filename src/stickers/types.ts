/** 스티커 묶음 — Figma 의 원본 시트 단위 */
/** made = 오늘의 이야기로 만든 스티커 (스티커 완성 화면에서 로비로 들어옴) */
export type StickerPack = 'emotion' | 'typo' | 'rabbit' | 'made'

/** scripts/slice-stickers.py 가 만드는 원본 정보 */
export interface StickerSource {
  /** `${pack}-${이름}` 예) 'emotion-finally', 'rabbit-lets-go' */
  id: string
  pack: StickerPack
  /** 사람이 읽는 이름 */
  name: string
  file: string
  /** 잘라낸 이미지의 원본 픽셀 크기 */
  width: number
  height: number
  /** 원본 시트에서의 위치 [x, y, w, h] — Figma 크롭과 비교할 때 참고 */
  sheetRect: [number, number, number, number]
  /** 원본 시트 전체 크기 [w, h] */
  sheetSize: [number, number]
}

export interface Sticker extends StickerSource {
  /** 번들된 이미지 URL */
  src: string
}
