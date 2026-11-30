import { useEffect, useState } from 'react'
import styles from './dev.module.css'

interface Touch {
  id: number
  x: number
  y: number
}

/** 현재 닿아 있는 손가락 위치를 동그라미로 그린다 (화면 녹화로 시연할 때 유용) */
export function TouchVisualizer() {
  const [touches, setTouches] = useState<Touch[]>([])

  useEffect(() => {
    const map = new Map<number, Touch>()
    let raf = 0
    const flush = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setTouches([...map.values()]))
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.buttons === 0) return
      map.set(e.pointerId, { id: e.pointerId, x: e.clientX, y: e.clientY })
      flush()
    }
    const move = (e: PointerEvent) => {
      if (!map.has(e.pointerId)) return
      map.set(e.pointerId, { id: e.pointerId, x: e.clientX, y: e.clientY })
      flush()
    }
    const up = (e: PointerEvent) => {
      if (map.delete(e.pointerId)) flush()
    }
    const opts = { capture: true }
    window.addEventListener('pointerdown', down, opts)
    window.addEventListener('pointermove', move, opts)
    window.addEventListener('pointerup', up, opts)
    window.addEventListener('pointercancel', up, opts)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointerdown', down, opts)
      window.removeEventListener('pointermove', move, opts)
      window.removeEventListener('pointerup', up, opts)
      window.removeEventListener('pointercancel', up, opts)
    }
  }, [])

  return (
    <div className={styles.touchLayer} aria-hidden>
      {touches.map((t) => (
        <span key={t.id} className={styles.touchDot} style={{ left: t.x, top: t.y }} />
      ))}
    </div>
  )
}
