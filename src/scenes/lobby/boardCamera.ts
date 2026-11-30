import { useMemo } from 'react'
import { animate, useMotionValue, type MotionValue } from 'motion/react'
import type { Point } from '../../device/StageContext'

/**
 * 큰 화면(본체) 카메라 — Figma 캔버스처럼 두 손가락으로 옮기고 벌려서 확대한다.
 * 콜라주·붙인 요소는 "월드" 좌표(Figma 좌표 그대로)에 있고, 카메라가 그 판을 옮기고 키운다.
 *   화면 좌표 = 월드 좌표 × zoom + (x, y)
 */
export const BOARD = { w: 639, h: 750 } as const

export const CAMERA_LIMIT = {
  minZoom: 0.5,
  maxZoom: 2.5,
  /** 원래 판에서 화면이 얼마나 멀리까지 갈 수 있는지 (design px) */
  roam: 1200,
} as const

export interface Camera {
  x: MotionValue<number>
  y: MotionValue<number>
  zoom: MotionValue<number>
}

export function useCamera(): Camera {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const zoom = useMotionValue(1)
  return useMemo(() => ({ x, y, zoom }), [x, y, zoom])
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function setCamera(cam: Camera, x: number, y: number, zoom: number) {
  const z = clamp(zoom, CAMERA_LIMIT.minZoom, CAMERA_LIMIT.maxZoom)
  const { roam } = CAMERA_LIMIT
  cam.x.set(clamp(x, BOARD.w - BOARD.w * z - roam, roam))
  cam.y.set(clamp(y, BOARD.h - BOARD.h * z - roam, roam))
  cam.zoom.set(z)
}

/** 화면 위 한 점(anchor)을 그대로 둔 채 확대·축소 */
export function zoomAt(cam: Camera, anchor: Point, zoom: number) {
  const z0 = cam.zoom.get()
  const z = clamp(zoom, CAMERA_LIMIT.minZoom, CAMERA_LIMIT.maxZoom)
  setCamera(cam, anchor.x - ((anchor.x - cam.x.get()) * z) / z0, anchor.y - ((anchor.y - cam.y.get()) * z) / z0, z)
}

/** 원래 보기(Figma 화면 그대로)로 부드럽게 돌아가기 */
export function resetCamera(cam: Camera) {
  const spring = { type: 'spring', stiffness: 260, damping: 30 } as const
  animate(cam.x, 0, spring)
  animate(cam.y, 0, spring)
  animate(cam.zoom, 1, spring)
}

export function screenToWorld(cam: Camera, p: Point): Point {
  const z = cam.zoom.get()
  return { x: (p.x - cam.x.get()) / z, y: (p.y - cam.y.get()) / z }
}
