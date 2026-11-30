import { useId } from 'react'
import styles from './GridBackground.module.css'

export interface GridBackgroundProps {
  /** 격자 한 칸 크기 (Figma: 49.854) */
  cell?: number
  /** 격자 시작 위치 — Figma 의 격자 그룹 위치에 맞출 때 사용 */
  offsetX?: number
  offsetY?: number
  /** 'light' = 기본 회색 배경, 'dark' = 검정 배경 */
  tone?: 'light' | 'dark'
  /** 배경색을 직접 지정 (예: 메인 로비 본체 #dfdfdf) */
  background?: string
  /** 격자선 색을 직접 지정 (예: 메인 로비 본체 #bfbfbf) */
  lineColor?: string
}

/**
 * 화면 공통 배경: 모서리가 둥근 사각형 격자.
 * Figma 에서는 49.854px 사각형(테두리 0.35px #eaeaea, radius 5)을 빽빽하게 깔아 둔 형태.
 */
export function GridBackground({
  cell = 49.854,
  offsetX = 0,
  offsetY = 0,
  tone = 'light',
  background,
  lineColor,
}: GridBackgroundProps) {
  const id = `grid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const stroke = 0.35
  return (
    <svg
      className={styles.grid}
      data-tone={tone}
      aria-hidden
      width="100%"
      height="100%"
      style={{ background, color: lineColor }}
    >
      <defs>
        <pattern id={id} width={cell} height={cell} x={offsetX} y={offsetY} patternUnits="userSpaceOnUse">
          <rect
            x={stroke / 2}
            y={stroke / 2}
            width={cell - stroke}
            height={cell - stroke}
            rx={5}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
