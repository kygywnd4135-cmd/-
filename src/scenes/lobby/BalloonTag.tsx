import type { CSSProperties } from 'react'
import { cx } from '../../lib/cx'
import styles from './BalloonTag.module.css'

export interface BalloonTagProps {
  text: string
  color: string
  /** 생략하면 배경이 밝으면 진한 회색, 어두우면 흰색 */
  textColor?: string
  /** 뾰족한 모서리 — 'bl' 왼쪽 아래 (기본) / 'br' 오른쪽 아래 */
  tail?: 'bl' | 'br'
  /** 생략하면 글자 길이에 맞춰 늘어난다 (최소 134) */
  width?: number
  height?: number
  fontSize?: number
  fontWeight?: number
  shadow?: string
  className?: string
  style?: CSSProperties
}

/**
 * 말풍선 꼬리표 — Figma 본체의 "정말 멋져 Bro", "11.28의 기록" 등.
 * 한쪽 아래 모서리만 뾰족하고 나머지는 둥근 15px.
 */
export function BalloonTag({
  text,
  color,
  textColor,
  tail = 'bl',
  width,
  height = 36,
  fontSize = 14.5,
  fontWeight = 600,
  shadow = '0 0 4px rgba(0, 0, 0, 0.25)',
  className,
  style,
}: BalloonTagProps) {
  return (
    <div
      className={cx(styles.tag, className)}
      style={{
        width,
        minWidth: width ? undefined : 134,
        height,
        backgroundColor: color,
        color: textColor ?? (isLight(color) ? '#404040' : '#ffffff'),
        borderRadius: tail === 'bl' ? '15px 15px 15px 0' : '15px 15px 0 15px',
        boxShadow: shadow,
        fontSize,
        fontWeight,
        ...style,
      }}
    >
      {text}
    </div>
  )
}

export function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 200
}
