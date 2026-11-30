import type { ReactNode, RefObject } from 'react'
import { create } from 'zustand'
import { motionValue } from 'motion/react'
import type { Point, StageApi } from '../../device/StageContext'

/**
 * 화면 간 드래그 앤 드롭 (작은 화면 → 큰 화면 등).
 * 드래그 중인 물체(ghost)는 스테이지 최상단 DragLayer 에 그려지므로 두 화면 경계를 넘어 다닌다.
 */

export interface DropEvent<T = unknown> {
  dragId: string
  data: T
  /** 이하 좌표는 모두 드롭 존 기준 (design px) */
  pointer: Point
  itemTopLeft: Point
  itemCenter: Point
  itemSize: { width: number; height: number }
}

export interface DropZoneOptions<T = unknown> {
  id: string
  /** 이 데이터를 받을 수 있는지 (기본: 전부 받음) */
  accepts?: (data: unknown) => boolean
  onDrop: (event: DropEvent<T>) => void
  onEnter?: () => void
  onLeave?: () => void
}

interface ZoneEntry {
  opts: RefObject<DropZoneOptions<any>>
  getElement: () => HTMLElement | null
}

export interface ActiveDrag {
  dragId: string
  data: unknown
  ghost: ReactNode
  size: { width: number; height: number }
  /** 드래그 시작 시 원래 위치 (스테이지 좌표) — 실패하면 여기로 돌아간다 */
  origin: Point
  /** 물체 안에서 손가락이 잡은 위치 */
  grab: Point
  onEnd?: (result: { droppedOn: string | null }) => void
}

export type DragPhase = 'idle' | 'dragging' | 'dropping' | 'returning'

interface DndState {
  active: ActiveDrag | null
  overZone: string | null
  phase: DragPhase
}

export const useDndStore = create<DndState>(() => ({ active: null, overZone: null, phase: 'idle' }))

/** ghost 위치 (스테이지 좌표, 왼쪽 위) */
export const dragPos = { x: motionValue(0), y: motionValue(0) }

export const zones = new Map<string, ZoneEntry>()

let stage: StageApi | null = null
let lastClient: Point = { x: 0, y: 0 }

export function startDrag(
  api: StageApi,
  args: Omit<ActiveDrag, 'origin' | 'size' | 'grab'> & {
    sourceEl: HTMLElement
    /** 처음 손가락이 닿은 위치 — 물체 안에서 잡은 지점 계산용 */
    startClientX: number
    startClientY: number
    /** 드래그가 시작된 순간의 현재 위치 */
    clientX: number
    clientY: number
  },
) {
  stage = api
  const scale = api.getScale()
  const r = args.sourceEl.getBoundingClientRect()
  const origin = api.clientToStage(r.left, r.top)
  const p = api.clientToStage(args.startClientX, args.startClientY)
  dragPos.x.set(origin.x)
  dragPos.y.set(origin.y)
  useDndStore.setState({
    active: {
      dragId: args.dragId,
      data: args.data,
      ghost: args.ghost,
      onEnd: args.onEnd,
      origin,
      size: { width: r.width / scale, height: r.height / scale },
      grab: { x: p.x - origin.x, y: p.y - origin.y },
    },
    overZone: null,
    phase: 'dragging',
  })
  moveDrag(args.clientX, args.clientY)
}

export function moveDrag(clientX: number, clientY: number) {
  const { active, overZone, phase } = useDndStore.getState()
  if (!active || !stage || phase !== 'dragging') return
  lastClient = { x: clientX, y: clientY }
  const p = stage.clientToStage(clientX, clientY)
  dragPos.x.set(p.x - active.grab.x)
  dragPos.y.set(p.y - active.grab.y)

  const next = hitZone(clientX, clientY, active.data)
  if (next !== overZone) {
    if (overZone) zones.get(overZone)?.opts.current?.onLeave?.()
    if (next) zones.get(next)?.opts.current?.onEnter?.()
    useDndStore.setState({ overZone: next })
  }
}

export function endDrag() {
  const { active, overZone, phase } = useDndStore.getState()
  if (!active || !stage || phase !== 'dragging') return
  const zone = overZone ? zones.get(overZone) : undefined
  const zoneEl = zone?.getElement()

  if (zone && zoneEl && overZone) {
    const s = stage.getScale()
    const zr = zoneEl.getBoundingClientRect()
    const pointer = { x: (lastClient.x - zr.left) / s, y: (lastClient.y - zr.top) / s }
    const tl = { x: pointer.x - active.grab.x, y: pointer.y - active.grab.y }
    zone.opts.current?.onLeave?.()
    zone.opts.current?.onDrop({
      dragId: active.dragId,
      data: active.data,
      pointer,
      itemTopLeft: tl,
      itemCenter: { x: tl.x + active.size.width / 2, y: tl.y + active.size.height / 2 },
      itemSize: active.size,
    })
    useDndStore.setState({ phase: 'dropping', overZone: null })
    active.onEnd?.({ droppedOn: overZone })
  } else {
    cancelDrag()
  }
}

/** 드롭 실패 / 손가락 취소 → 원래 자리로 돌아간다 */
export function cancelDrag() {
  const { active, overZone, phase } = useDndStore.getState()
  if (!active || phase !== 'dragging') return
  if (overZone) zones.get(overZone)?.opts.current?.onLeave?.()
  useDndStore.setState({ phase: 'returning', overZone: null })
  active.onEnd?.({ droppedOn: null })
}

/** ghost 애니메이션이 끝나면 DragLayer 가 호출 */
export function finishDrag() {
  useDndStore.setState({ active: null, overZone: null, phase: 'idle' })
}

function hitZone(clientX: number, clientY: number, data: unknown): string | null {
  let el = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-dropzone]') ?? null
  while (el) {
    const id = el.dataset.dropzone
    const entry = id ? zones.get(id) : undefined
    if (id && entry && (entry.opts.current?.accepts?.(data) ?? true)) return id
    el = el.parentElement?.closest<HTMLElement>('[data-dropzone]') ?? null
  }
  return null
}
