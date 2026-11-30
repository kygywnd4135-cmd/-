import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useStage } from '../device/StageContext'
import { useLatest } from './useLatest'
import { capturePointer } from './capture'

export type SwipeDirection = 'left' | 'right' | 'up' | 'down'

export interface SwipeInfo {
  /** 이동 거리 (design px) */
  distance: number
  /** 손을 떼기 직전 속도 (design px / ms) */
  velocity: number
}

export interface SwipeOptions {
  onSwipe: (direction: SwipeDirection, info: SwipeInfo) => void
  /** 어느 방향만 볼지 (기본 both) */
  axis?: 'x' | 'y' | 'both'
  /** 이 거리 이상이면 스와이프 (design px, 기본 48) */
  minDistance?: number
  /** 짧게 튕겨도 이 속도 이상이면 스와이프 (design px/ms, 기본 0.5) */
  minVelocity?: number
}

interface Sample {
  x: number
  y: number
  t: number
}

/** 넘기기(스와이프) 제스처 — 카드 넘기기, 화면 넘기기 등에 사용 */
export function useSwipe(options: SwipeOptions) {
  const { getScale } = useStage()
  const opts = useLatest(options)
  const state = useRef<{ pointerId: number; scale: number; start: Sample; samples: Sample[] } | null>(
    null,
  )

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (state.current) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      capturePointer(e.currentTarget, e.pointerId)
      const p = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      state.current = { pointerId: e.pointerId, scale: getScale(), start: p, samples: [p] }
    },
    [getScale],
  )

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const s = state.current
    if (!s || s.pointerId !== e.pointerId) return
    s.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp })
    // 최근 100ms 만 남겨 속도 계산
    while (s.samples.length > 2 && e.timeStamp - s.samples[0].t > 100) s.samples.shift()
  }, [])

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = state.current
      if (!s || s.pointerId !== e.pointerId) return
      state.current = null
      const o = opts.current
      const dx = (e.clientX - s.start.x) / s.scale
      const dy = (e.clientY - s.start.y) / s.scale
      const axis = o.axis ?? 'both'
      const horizontal = axis === 'x' || (axis === 'both' && Math.abs(dx) >= Math.abs(dy))
      const d = horizontal ? dx : dy

      const first = s.samples[0]
      const dt = Math.max(1, e.timeStamp - first.t)
      const v = ((horizontal ? e.clientX - first.x : e.clientY - first.y) / s.scale / dt) || 0

      const passed =
        Math.abs(d) >= (o.minDistance ?? 48) || (Math.abs(v) >= (o.minVelocity ?? 0.5) && Math.abs(d) >= 12)
      if (!passed) return
      const dir: SwipeDirection = horizontal ? (d > 0 ? 'right' : 'left') : d > 0 ? 'down' : 'up'
      o.onSwipe(dir, { distance: Math.abs(d), velocity: Math.abs(v) })
    },
    [opts],
  )

  const onPointerCancel = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (state.current?.pointerId === e.pointerId) state.current = null
  }, [])

  return { swipeHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } }
}
