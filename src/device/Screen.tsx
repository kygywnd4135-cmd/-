import type { ReactNode } from 'react'
import { SCREEN_ORIGIN, SCREEN_SIZE, type ScreenId } from './spec'
import styles from './Screen.module.css'

/** 기기의 물리 화면 하나. 내용은 화면 밖으로 넘치지 않게 잘린다. */
export function Screen({ id, children }: { id: ScreenId; children: ReactNode }) {
  const { width, height } = SCREEN_SIZE[id]
  const { x, y } = SCREEN_ORIGIN[id]
  return (
    <section
      className={styles.screen}
      data-screen={id}
      data-label={`${id} · ${width}×${height}`}
      style={{ left: x, top: y, width, height }}
    >
      {children}
    </section>
  )
}
