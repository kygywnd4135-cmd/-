import { useEffect, useId, useRef } from 'react'
import type { Camera } from './boardCamera'

const CELL = 49.854
const STROKE = 0.35
const RADIUS = 5

/**
 * 카메라를 따라 움직이는 끝없는 격자 (Figma 본체 격자 값 그대로).
 * 손가락을 움직일 때마다 React 를 다시 그리지 않고 패턴 속성만 바꾼다.
 */
export function CameraGrid({
  cam,
  offsetX,
  offsetY,
  background,
  lineColor,
}: {
  cam: Camera
  offsetX: number
  offsetY: number
  background: string
  lineColor: string
}) {
  const id = `cgrid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const pattern = useRef<SVGPatternElement>(null)
  const tile = useRef<SVGRectElement>(null)

  useEffect(() => {
    const update = () => {
      const p = pattern.current
      const t = tile.current
      if (!p || !t) return
      const z = cam.zoom.get()
      const cell = CELL * z
      const sw = STROKE * z
      p.setAttribute('width', String(cell))
      p.setAttribute('height', String(cell))
      p.setAttribute('x', String(cam.x.get() + offsetX * z))
      p.setAttribute('y', String(cam.y.get() + offsetY * z))
      t.setAttribute('x', String(sw / 2))
      t.setAttribute('y', String(sw / 2))
      t.setAttribute('width', String(cell - sw))
      t.setAttribute('height', String(cell - sw))
      t.setAttribute('rx', String(RADIUS * z))
      t.setAttribute('stroke-width', String(sw))
    }
    update()
    const offs = [cam.x.on('change', update), cam.y.on('change', update), cam.zoom.on('change', update)]
    return () => offs.forEach((off) => off())
  }, [cam, offsetX, offsetY])

  return (
    <svg
      aria-hidden
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0, display: 'block', background, pointerEvents: 'none' }}
    >
      <defs>
        <pattern ref={pattern} id={id} patternUnits="userSpaceOnUse">
          <rect ref={tile} fill="none" stroke={lineColor} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
