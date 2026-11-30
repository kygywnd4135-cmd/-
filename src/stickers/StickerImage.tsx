import type { CSSProperties } from 'react'
import { getSticker } from './catalog'

/** 크기를 지정하지 않았을 때: 원본 픽셀 × 0.5 (Figma 화면에서 쓰인 크기와 비슷) */
const DEFAULT_SCALE = 0.5

export interface StickerImageProps {
  id: string
  /** design px. width 나 height 중 하나만 주면 비율은 원본대로 */
  width?: number
  height?: number
  className?: string
  style?: CSSProperties
}

/**
 * 스티커 이미지 한 장.
 *   <StickerImage id="emotion-finally" height={90} />
 */
export function StickerImage({ id, width, height, className, style }: StickerImageProps) {
  const sticker = getSticker(id)
  if (!sticker) {
    if (import.meta.env.DEV) console.warn(`[stickers] 없는 스티커 id: ${id}`)
    return null
  }
  const ratio = sticker.width / sticker.height
  const w = width ?? (height !== undefined ? height * ratio : sticker.width * DEFAULT_SCALE)
  const h = height ?? w / ratio

  return (
    <img
      src={sticker.src}
      alt={sticker.name}
      width={w}
      height={h}
      draggable={false}
      decoding="async"
      className={className}
      style={{ display: 'block', ...style }}
    />
  )
}
