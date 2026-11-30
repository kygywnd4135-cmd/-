import { STICKER_SOURCES } from './stickers.generated'
import madeLetsGo from '../scenes/sticker/assets/sticker-lets-go.webp'
import type { Sticker, StickerPack } from './types'

/**
 * 스티커 목록 — Figma 원본 시트에서 잘라낸 이미지 그대로 사용한다.
 *   emotion : 여유롭게 배치된 12가지 감정 스티커
 *   typo    : 형광 감정 타이포 스티커 16종
 *   rabbit  : 네온 그래픽 감정 토끼 스티커 12종
 */
const urls = import.meta.glob<string>('./images/*.png', { eager: true, query: '?url', import: 'default' })

/**
 * 오늘의 이야기로 만든 스티커 (Figma 1500:14324 의 완성 스티커). 시트에서 자른 것이 아니라 그림 한 장.
 * width/height 는 다른 스티커와 비슷한 크기로 붙도록 맞춘 기준 px (실제 그림은 1130×940)
 */
const MADE_STICKERS: Sticker[] = [
  {
    id: 'made-lets-go',
    pack: 'made',
    name: "LET'S GO 토끼",
    file: 'sticker-lets-go.webp',
    width: 360,
    height: 299.5,
    sheetRect: [0, 0, 1130, 940],
    sheetSize: [1130, 940],
    src: madeLetsGo,
  },
]

export const STICKERS: Sticker[] = [...STICKER_SOURCES.map((s) => ({ ...s, src: urls[`./images/${s.file}`] })), ...MADE_STICKERS]

export const PACK_LABEL: Record<StickerPack, string> = {
  emotion: '감정 스티커',
  typo: '타이포 스티커',
  rabbit: '토끼 스티커',
  made: '만든 스티커',
}

const byId = new Map(STICKERS.map((s) => [s.id, s]))

export function getSticker(id: string): Sticker | undefined {
  return byId.get(id)
}

export function stickersInPack(pack: StickerPack): Sticker[] {
  return STICKERS.filter((s) => s.pack === pack)
}

if (import.meta.env.DEV) {
  const missing = STICKERS.filter((s) => !s.src).map((s) => s.file)
  if (missing.length) console.warn('[stickers] 이미지 파일이 없습니다:', missing)
}
