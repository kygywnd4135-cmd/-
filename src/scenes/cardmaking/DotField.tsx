import { useEffect, useRef } from 'react'
import type { MotionValue } from 'motion/react'
import { useStage } from '../../device/StageContext'

/**
 * "만드는 중" 카드 안의 초록 점 격자. 점 색 #00925a, 간격 12.333.
 * 두 덩어리의 "빛"이 있어 가운데로 갈수록 점이 크고 진하다 (투명도 0.16 → 0.87, 지름 1.97 → 3.08).
 * Figma 에 그려진 진행률(refProgress)일 때 Figma 와 똑같고, 진행되면 두 덩어리가 가운데를 돌며 커지고
 * 100% 에는 전체가 밝아진다.
 */
export interface DotFieldConfig {
  /** 그리는 영역 크기 (카드 크기) */
  w: number
  h: number
  cols: number
  rows: number
  /** 첫 점 중심 (영역 기준) */
  x0: number
  y0: number
  /** Figma 그림의 진행률과 그때 두 빛의 중심(영역 기준)·퍼짐 */
  refProgress: number
  blobs: { x: number; y: number }[]
  sigma: number
}

/** 카드 만들기 (Figma 1500:16454, 40%) — 22 × 28 */
export const CARD_DOTS: DotFieldConfig = {
  w: 277,
  h: 373,
  cols: 22,
  rows: 28,
  x0: 9.2,
  y0: 20.2,
  refProgress: 0.4,
  blobs: [
    { x: 58.5, y: 106.5 },
    { x: 231.2, y: 279.2 },
  ],
  sigma: 53,
}

const PITCH = 12.333
const BASE_OP = 0.16
const RANGE_OP = 0.71
const BASE_D = 1.97
const D_PER_OP = 1.56

export function DotField({ progress, config, className }: { progress: MotionValue<number>; config: DotFieldConfig; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useStage()
  const { w: W, h: H } = config

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const { cols, rows, x0, y0, refProgress, blobs, sigma: refSigma } = config
    // 빛이 도는 중심 = 점 격자 가운데
    const center = { x: x0 + ((cols - 1) * PITCH) / 2, y: y0 + ((rows - 1) * PITCH) / 2 }
    const offsets = blobs.map((b) => ({ dx: b.x - center.x, dy: b.y - center.y }))
    // 화면에 보이는 실제 픽셀만큼 그려서 또렷하게
    const px = Math.min(4, stage.getScale() * (window.devicePixelRatio || 1))
    c.width = Math.round(W * px)
    c.height = Math.round(H * px)

    const draw = (p: number) => {
      ctx.setTransform(px, 0, 0, px, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#00925a'
      // Figma 진행률에서 Figma 그대로 (그 퍼짐, 회전 0)
      const sigma = (refSigma * (0.6 + p)) / (0.6 + refProgress)
      const turn = (p - refProgress) * Math.PI * 1.6
      const cos = Math.cos(turn)
      const sin = Math.sin(turn)
      const centers = offsets.map((b) => ({ x: center.x + b.dx * cos - b.dy * sin, y: center.y + b.dx * sin + b.dy * cos }))
      const glow = Math.max(0, p - 0.8) * 2.5
      const k = 1 / (2 * sigma * sigma)
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * PITCH
        for (let col = 0; col < cols; col++) {
          const x = x0 + col * PITCH
          let I = glow
          for (const m of centers) I += Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) * k)
          I = Math.min(1, I)
          const op = BASE_OP + RANGE_OP * I
          ctx.globalAlpha = op
          ctx.beginPath()
          ctx.arc(x, y, (BASE_D + D_PER_OP * (op - BASE_OP)) / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    draw(progress.get())
    return progress.on('change', draw)
  }, [stage, progress, config, W, H])

  return <canvas ref={canvas} className={className} style={{ width: W, height: H }} aria-hidden />
}
