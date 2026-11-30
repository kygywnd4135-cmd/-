import type { CSSProperties } from 'react'
import { getSticker } from './catalog'

/**
 * Figma 이미지 채우기(scaleMode CROP)의 imageTransform 값.
 * Figma 의 [[sx, 0, tx], [0, sy, ty]] — 시트 전체를 1×1 로 볼 때 보여 주는 영역.
 */
export interface FigmaCrop {
  tx: number
  ty: number
  sx: number
  sy: number
}

export interface StickerCropProps {
  id: string
  crop: FigmaCrop
  /** Figma 에서 이 이미지 상자의 크기 (회전 전, design px) */
  width: number
  height: number
  className?: string
  style?: CSSProperties
}

/**
 * Figma 화면에서 시트를 크롭해 쓴 스티커를 **똑같은 위치·크기**로 그린다.
 * 잘라 둔 스티커 이미지를 Figma 크롭 영역 기준으로 배치하고, 상자 밖은 잘라낸다.
 */
export function StickerCrop({ id, crop, width, height, className, style }: StickerCropProps) {
  const s = getSticker(id)
  if (!s) {
    if (import.meta.env.DEV) console.warn(`[stickers] 없는 스티커 id: ${id}`)
    return null
  }
  const [sx0, sy0, sw, sh] = s.sheetRect
  const [W, H] = s.sheetSize
  const left = ((sx0 / W - crop.tx) / crop.sx) * width
  const top = ((sy0 / H - crop.ty) / crop.sy) * height
  const w = (sw / W / crop.sx) * width
  const h = (sh / H / crop.sy) * height

  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden', width, height, ...style }}>
      <img
        src={s.src}
        alt={s.name}
        draggable={false}
        decoding="async"
        style={{ position: 'absolute', display: 'block', left, top, width: w, height: h, maxWidth: 'none' }}
      />
    </div>
  )
}
