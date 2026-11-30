import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { useStage } from '../../device/StageContext'
import { useLatest } from '../useLatest'
import { cancelDrag, endDrag, moveDrag, startDrag, useDndStore } from './dndStore'

/**
 * 드래그 시작 조건
 * - distance: 이만큼 움직이면 시작 (design px, 기본 6)
 * - delay   : 이 시간(ms) 동안 가만히 누르고 있어야 시작 (길게 눌러 집기)
 * - axis    : 이 방향으로 움직일 때만 시작. 가로 스크롤 목록에서 axis:'y' 로 두면
 *             좌우는 스크롤, 아래로 끌면 드래그가 된다.
 */
export interface DragActivation {
  distance?: number
  delay?: number
  axis?: 'x' | 'y'
}

export interface DraggableOptions<T> {
  id: string
  data: T
  /** 드래그하는 동안 손가락을 따라다닐 모양 */
  ghost: ReactNode | (() => ReactNode)
  activation?: DragActivation
  disabled?: boolean
  onDragStart?: () => void
  onDragEnd?: (result: { droppedOn: string | null }) => void
}

export function useDraggable<T>(options: DraggableOptions<T>) {
  const stage = useStage()
  const opts = useLatest(options)
  const pending = useRef<(() => void) | null>(null)
  const isDragging = useDndStore((s) => s.active?.dragId === options.id)

  useEffect(() => () => pending.current?.(), [])

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const o = opts.current
      if (o.disabled || pending.current || useDndStore.getState().phase !== 'idle') return
      if (e.pointerType === 'mouse' && e.button !== 0) return

      const el = e.currentTarget
      const scale = stage.getScale()
      const act = { distance: 6, ...o.activation }
      const pointerId = e.pointerId
      const x0 = e.clientX
      const y0 = e.clientY
      let lastX = x0
      let lastY = y0
      let started = false
      let timer: number | undefined

      const begin = () => {
        started = true
        window.clearTimeout(timer)
        const cur = opts.current
        startDrag(stage, {
          dragId: cur.id,
          data: cur.data,
          ghost: typeof cur.ghost === 'function' ? cur.ghost() : cur.ghost,
          sourceEl: el,
          startClientX: x0,
          startClientY: y0,
          clientX: lastX,
          clientY: lastY,
          onEnd: (r) => opts.current.onDragEnd?.(r),
        })
        cur.onDragStart?.()
      }

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return
        lastX = ev.clientX
        lastY = ev.clientY
        if (started) {
          moveDrag(lastX, lastY)
          return
        }
        const dx = (lastX - x0) / scale
        const dy = (lastY - y0) / scale
        const d = Math.hypot(dx, dy)
        if (act.delay) {
          // 길게 누르기 전에 움직이면 드래그가 아니라 스크롤 등으로 본다
          if (d > act.distance + 4) cleanup()
          return
        }
        if (d < act.distance) return
        if (act.axis === 'y' && Math.abs(dy) < Math.abs(dx)) return cleanup()
        if (act.axis === 'x' && Math.abs(dx) < Math.abs(dy)) return cleanup()
        begin()
      }

      const onUp = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return
        if (started) {
          // 마지막 move 이후 위치가 바뀌었을 수 있으니 손을 뗀 위치로 한 번 더 갱신
          moveDrag(ev.clientX, ev.clientY)
          endDrag()
        }
        cleanup()
      }

      const onCancel = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return
        if (started) cancelDrag()
        cleanup()
      }

      const cleanup = () => {
        window.clearTimeout(timer)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
        pending.current = null
      }

      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancel)
      if (act.delay) timer = window.setTimeout(begin, act.delay)
      pending.current = cleanup
    },
    [opts, stage],
  )

  return { isDragging, dragHandlers: { onPointerDown } }
}
