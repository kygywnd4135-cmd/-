import { useEffect } from 'react'
import { animate, motion } from 'motion/react'
import { dragPos, finishDrag, useDndStore } from './dndStore'
import styles from './DragLayer.module.css'

const RETURN_SPRING = { type: 'spring', stiffness: 500, damping: 38 } as const

/** 드래그 중인 물체를 두 화면 위에 그리는 레이어. 스테이지 안 맨 마지막에 둔다. */
export function DragLayer() {
  const active = useDndStore((s) => s.active)
  const phase = useDndStore((s) => s.phase)

  // 드래그 중에는 브라우저 스크롤을 막는다 (스크롤 목록 안에서 집어 올린 경우)
  useEffect(() => {
    const block = (e: TouchEvent) => {
      if (useDndStore.getState().phase === 'dragging' && e.cancelable) e.preventDefault()
    }
    document.addEventListener('touchmove', block, { passive: false })
    return () => document.removeEventListener('touchmove', block)
  }, [])

  useEffect(() => {
    if (!active) return
    if (phase === 'returning') {
      const ax = animate(dragPos.x, active.origin.x, RETURN_SPRING)
      const ay = animate(dragPos.y, active.origin.y, RETURN_SPRING)
      let done = false
      Promise.all([ax, ay]).then(() => {
        if (!done) finishDrag()
      })
      return () => {
        done = true
        ax.stop()
        ay.stop()
      }
    }
    if (phase === 'dropping') {
      const t = window.setTimeout(finishDrag, 140)
      return () => window.clearTimeout(t)
    }
  }, [phase, active])

  if (!active) return null

  return (
    <div className={styles.layer}>
      <motion.div
        className={styles.ghost}
        data-phase={phase}
        style={{ x: dragPos.x, y: dragPos.y, width: active.size.width, height: active.size.height }}
        initial={{ scale: 1 }}
        animate={
          phase === 'dragging'
            ? { scale: 1.08, opacity: 1 }
            : phase === 'returning'
              ? { scale: 1, opacity: 1 }
              : { scale: 1, opacity: 0 }
        }
        transition={{ duration: 0.14 }}
      >
        {active.ghost}
      </motion.div>
    </div>
  )
}
