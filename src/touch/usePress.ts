import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useStage } from '../device/StageContext'
import { useLatest } from './useLatest'
import { capturePointer } from './capture'

export interface PressOptions {
  /** 손가락을 뗐을 때 (요소 안에서 떼야 실행) */
  onPress?: () => void
  /** 일정 시간 누르고 있으면 실행. 실행되면 onPress 는 실행되지 않는다 */
  onLongPress?: () => void
  /** 길게 누르기 판정 시간 (ms, 기본 500) */
  longPressMs?: number
  /** 이만큼 움직이면 누르기를 취소 (design px, 기본 10) — 스크롤과 구분 */
  slop?: number
  disabled?: boolean
}

interface PressState {
  pointerId: number
  x: number
  y: number
  scale: number
  timer: number | undefined
  longFired: boolean
}

/**
 * 탭 / 길게 누르기.
 * click 이벤트 대신 pointer 이벤트를 써서 터치 지연이 없고, 눌림 상태(pressed)를 준다.
 */
export function usePress(options: PressOptions) {
  const { getScale } = useStage()
  const opts = useLatest(options)
  const state = useRef<PressState | null>(null)
  const [pressed, setPressed] = useState(false)

  const end = useCallback(() => {
    const s = state.current
    if (s?.timer !== undefined) window.clearTimeout(s.timer)
    state.current = null
    setPressed(false)
  }, [])

  useEffect(
    () => () => {
      if (state.current?.timer !== undefined) window.clearTimeout(state.current.timer)
    },
    [],
  )

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const o = opts.current
      if (o.disabled || state.current) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      capturePointer(e.currentTarget, e.pointerId)
      const s: PressState = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        scale: getScale(),
        timer: undefined,
        longFired: false,
      }
      if (o.onLongPress) {
        s.timer = window.setTimeout(() => {
          s.timer = undefined
          s.longFired = true
          setPressed(false)
          opts.current.onLongPress?.()
        }, o.longPressMs ?? 500)
      }
      state.current = s
      setPressed(true)
    },
    [getScale, opts],
  )

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = state.current
      if (!s || s.pointerId !== e.pointerId) return
      const slop = (opts.current.slop ?? 10) * s.scale
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > slop) end()
    },
    [end, opts],
  )

  const onPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = state.current
      if (!s || s.pointerId !== e.pointerId) return
      const fire = !s.longFired && isInside(e.currentTarget, e.clientX, e.clientY)
      end()
      if (fire) opts.current.onPress?.()
    },
    [end, opts],
  )

  const onPointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (state.current?.pointerId === e.pointerId) end()
    },
    [end],
  )

  return {
    pressed,
    pressHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}

function isInside(el: Element, x: number, y: number) {
  const r = el.getBoundingClientRect()
  return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
}
