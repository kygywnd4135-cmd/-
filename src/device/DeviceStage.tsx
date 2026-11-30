import { useCallback, useMemo, useRef, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { STAGE_SIZE } from './spec'
import { StageContext, type StageApi } from './StageContext'
import { useViewportFit } from './useViewportFit'
import styles from './DeviceStage.module.css'

/**
 * 두 화면을 담는 스테이지.
 * 내부는 Figma 좌표(design px)로 그리고, 아이패드 화면 크기에 맞게 통째로 scale 한다.
 * 제스처 코드는 useStage().getScale() / clientToStage() 로 좌표를 보정한다.
 */
export function DeviceStage({ children }: { children: ReactNode }) {
  const { scale, left, top } = useViewportFit()
  const ref = useRef<HTMLDivElement>(null)

  const api = useMemo<StageApi>(() => {
    const getScale = () => {
      const el = ref.current
      if (!el) return 1
      return el.getBoundingClientRect().width / STAGE_SIZE.width || 1
    }
    return {
      getScale,
      getElement: () => ref.current,
      clientToStage: (clientX, clientY) => {
        const el = ref.current
        if (!el) return { x: clientX, y: clientY }
        const r = el.getBoundingClientRect()
        const s = r.width / STAGE_SIZE.width || 1
        return { x: (clientX - r.left) / s, y: (clientY - r.top) / s }
      },
    }
  }, [])

  // motion 의 drag 등 내장 제스처도 scale 된 스테이지 안에서 정확히 움직이도록 보정
  const transformPagePoint = useCallback(
    (p: { x: number; y: number }) => {
      const s = api.getScale()
      return { x: p.x / s, y: p.y / s }
    },
    [api],
  )

  return (
    <StageContext.Provider value={api}>
      <MotionConfig transformPagePoint={transformPagePoint}>
        <div
          ref={ref}
          className={styles.stage}
          style={{
            width: STAGE_SIZE.width,
            height: STAGE_SIZE.height,
            left,
            top,
            transform: `scale(${scale})`,
          }}
        >
          {children}
        </div>
      </MotionConfig>
    </StageContext.Provider>
  )
}
