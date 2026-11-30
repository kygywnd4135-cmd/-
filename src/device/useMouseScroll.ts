import { useEffect } from 'react'
import { useDndStore } from '../touch/dnd/dndStore'

/** 관성 계산용 최대 속도 (화면 px/ms) */
const MAX_V = 2.5

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

interface MouseDrag {
  el: HTMLElement
  axis: 'x' | 'y'
  pointerId: number
  x0: number
  y0: number
  start: number
  /** 스테이지 배율 — 마우스 이동(화면 px)을 스크롤 값(design px)으로 바꿀 때 사용 */
  scale: number
  active: boolean
  last: number
  t: number
  v: number
}

/**
 * 맥(마우스)에서 테스트할 때 스크롤 목록(.scroll-x / .scroll-y)을 손가락처럼 다루게 한다.
 * - 마우스로 끌어서 넘기기 (놓으면 관성)
 * - 가로 목록 위에서 세로 휠 → 가로로 넘기기
 * 터치 기기에서는 브라우저 기본 스크롤을 쓰므로 영향 없다.
 * 스크롤 방향과 다른 방향으로 끌면 손대지 않는다 (예: 가로 목록에서 아래로 끌면 스티커 드래그).
 */
export function useMouseScroll() {
  useEffect(() => {
    let drag: MouseDrag | null = null
    let raf = 0

    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      const el = (e.target as Element | null)?.closest<HTMLElement>('.scroll-x, .scroll-y')
      if (!el) return
      cancelAnimationFrame(raf)
      const axis = el.classList.contains('scroll-x') ? 'x' : 'y'
      const pos = axis === 'x' ? e.clientX : e.clientY
      drag = {
        el,
        axis,
        pointerId: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        start: axis === 'x' ? el.scrollLeft : el.scrollTop,
        scale: el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1,
        active: false,
        last: pos,
        t: e.timeStamp,
        v: 0,
      }
    }

    const move = (e: PointerEvent) => {
      const d = drag
      if (!d || e.pointerId !== d.pointerId) return
      if (useDndStore.getState().phase !== 'idle') {
        drag = null
        return
      }
      const along = d.axis === 'x' ? e.clientX - d.x0 : e.clientY - d.y0
      const across = d.axis === 'x' ? e.clientY - d.y0 : e.clientX - d.x0
      if (!d.active) {
        if (Math.abs(along) < 6) return
        if (Math.abs(across) > Math.abs(along)) {
          drag = null
          return
        }
        d.active = true
      }
      const pos = d.axis === 'x' ? e.clientX : e.clientY
      d.v = clamp((pos - d.last) / Math.max(8, e.timeStamp - d.t), -MAX_V, MAX_V)
      d.last = pos
      d.t = e.timeStamp
      const next = d.start - along / d.scale
      if (d.axis === 'x') d.el.scrollLeft = next
      else d.el.scrollTop = next
    }

    const up = (e: PointerEvent) => {
      const d = drag
      if (!d || e.pointerId !== d.pointerId) return
      drag = null
      // 멈췄다가 놓으면 관성 없음
      if (!d.active || e.timeStamp - d.t > 60) return
      // 관성: 손을 뗄 때 속도로 조금 더 미끄러진다
      let v = (d.v / d.scale) * 16
      const step = () => {
        if (Math.abs(v) < 0.4) return
        if (d.axis === 'x') d.el.scrollLeft -= v
        else d.el.scrollTop -= v
        v *= 0.94
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }

    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      const el = (e.target as Element | null)?.closest<HTMLElement>('.scroll-x')
      if (!el || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return // 트랙패드 가로 스와이프는 브라우저가 처리
      e.preventDefault()
      el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1)
    }

    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('wheel', wheel, { passive: false })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('wheel', wheel)
    }
  }, [])
}
