/** 스티커를 끌어다 놓을 때 Draggable 에 싣는 데이터 */
export interface StickerDrag {
  kind: 'sticker'
  stickerId: string
}

export function isStickerDrag(data: unknown): data is StickerDrag {
  return typeof data === 'object' && data !== null && (data as StickerDrag).kind === 'sticker'
}
