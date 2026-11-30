import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { motion, useMotionValue, type MotionValue } from 'motion/react'
import { useStage, type Point } from '../../device/StageContext'
import { cx } from '../../lib/cx'
import { useLatest } from '../useLatest'
import { capturePointer } from '../capture'
import styles from './TransformCanvas.module.css'

/**
 * 스티커 붙이기용 캔버스.
 * - 한 손가락: 이동
 * - 두 손가락: 이동 + 확대/축소 + 회전 (두 번째 손가락은 스티커 밖 아무 데나 놓아도 됨)
 * - 탭 / 길게 누르기
 * - 만진 스티커가 맨 앞으로 온다
 * - 마우스: 끌기 = 이동, 휠·트랙패드 핀치 = 크기, ⌥ + 휠·트랙패드 회전 = 회전
 *
 * <TransformCanvas>
 *   <TransformItem id="a" initial={{ x: 100, y: 200 }} onChangeEnd={save}>…</TransformItem>
 * </TransformCanvas>
 */

export interface Transform {
  /** 캔버스 기준 왼쪽 위 (design px) */
  x: number
  y: number
  scale: number
  /** 도 단위 */
  rotate: number
}

export interface TransformItemProps {
  id: string
  initial?: Partial<Transform>
  onTap?: () => void
  onLongPress?: () => void
  longPressMs?: number
  onGestureStart?: () => void
  onChangeEnd?: (t: Transform) => void
  /** false 면 손가락으로 움직일 수 없다 */
  movable?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}

interface ItemEntry {
  mv: {
    x: MotionValue<number>
    y: MotionValue<number>
    scale: MotionValue<number>
    rotate: MotionValue<number>
    z: MotionValue<number>
  }
  getElement: () => HTMLElement | null
  props: RefObject<TransformItemProps>
}

interface Gesture {
  id: string
  pointers: Map<number, Point>
  base: Transform
  startC: Point
  startD: number
  lastA: number
  accA: number
  moved: boolean
  t0: number
  maxPointers: number
  longTimer: number | undefined
  longFired: boolean
}

type Register = (id: string, entry: ItemEntry) => () => void
const RegistryCtx = createContext<Register | null>(null)
const ActiveCtx = createContext<string | null>(null)

/** 항목 안쪽(크기·회전 손잡이 등)에서 그 항목의 위치·크기·회전을 직접 바꿀 때 */
export interface TransformItemControls {
  mv: { x: MotionValue<number>; y: MotionValue<number>; scale: MotionValue<number>; rotate: MotionValue<number> }
  /** 크기 범위 안으로 맞춘 배율 */
  clampScale(scale: number): number
  /** 맨 위로 올리기 */
  bringToFront(): void
  /** 바꾸기 끝 — onChangeEnd 로 알린다 */
  commit(): void
}
const ItemCtx = createContext<TransformItemControls | null>(null)
const LimitsCtx = createContext<{ minScale: number; maxScale: number; front(): number } | null>(null)

export function useTransformItem() {
  const c = useContext(ItemCtx)
  if (!c) throw new Error('useTransformItem 은 <TransformItem> 안에서만 쓸 수 있습니다')
  return c
}

export interface TransformCanvasProps extends HTMLAttributes<HTMLDivElement> {
  minScale?: number
  maxScale?: number
  /** 스티커 중심이 캔버스 밖으로 나가지 않게 (기본 true) */
  keepInside?: boolean
  /**
   * 두 번째 손가락을 어떻게 쓸지
   * - 'anywhere' (기본): 아무 데나 놓아도 잡은 항목의 크기·회전
   * - 'same-item': 같은 항목 위에 놓을 때만 크기·회전. 다른 곳이면 항목을 놓아 주고
   *   바깥(예: 화면 이동)에 양보한다
   */
  pinch?: 'anywhere' | 'same-item'
  /** 마우스 휠(보조키 없이): 'scale' 항목 크기 (기본) / 'ignore' 무시하고 바깥에 넘김 (화면 이동용) */
  plainWheel?: 'scale' | 'ignore'
  /** true 를 돌려주면 새 항목 잡기를 시작하지 않는다 (다른 손가락이 이미 화면에 있을 때 등) */
  shouldBlockStart?: () => boolean
}

export function TransformCanvas({
  minScale = 0.4,
  maxScale = 3,
  keepInside = true,
  pinch = 'anywhere',
  plainWheel = 'scale',
  shouldBlockStart,
  className,
  children,
  ...rest
}: TransformCanvasProps) {
  const stage = useStage()
  const items = useRef(new Map<string, ItemEntry>())
  const gesture = useRef<Gesture | null>(null)
  /** 양보한 뒤 손을 뗄 때까지 무시할 손가락 */
  const ignored = useRef(new Set<number>())
  const zTop = useRef(1)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const limits = useLatest({ minScale, maxScale, keepInside, pinch, plainWheel, shouldBlockStart })
  const limitsCtx = useMemo(() => ({ minScale, maxScale, front: () => ++zTop.current }), [minScale, maxScale])

  /** 캔버스 자신의 좌표 — 캔버스가 확대·축소된 판 안에 있어도 손가락과 똑같이 움직이게 */
  const toLocal = (clientX: number, clientY: number): Point => {
    const el = canvasRef.current
    if (!el || !el.offsetWidth || !el.offsetHeight) return stage.clientToStage(clientX, clientY)
    const r = el.getBoundingClientRect()
    return { x: (clientX - r.left) / (r.width / el.offsetWidth), y: (clientY - r.top) / (r.height / el.offsetHeight) }
  }

  /** 잡고 있던 항목을 놓아 주고(지금 위치로 확정), 그 손가락들은 뗄 때까지 무시 */
  const yieldGesture = (g: Gesture) => {
    window.clearTimeout(g.longTimer)
    g.pointers.forEach((_, id) => ignored.current.add(id))
    gesture.current = null
    setActiveId(null)
    const entry = items.current.get(g.id)
    if (entry && g.moved) entry.props.current?.onChangeEnd?.(readTransform(entry))
  }

  const register = useCallback<Register>((id, entry) => {
    // 새로 생긴 항목은 맨 위에 (처음부터 있던 것들은 놓인 순서대로 쌓임) —
    // 붙이려고 누른 자리의 스티커가 눌리며 위로 올라와도 새로 붙인 것이 가려지지 않게
    if (!items.current.has(id)) entry.mv.z.set(++zTop.current)
    items.current.set(id, entry)
    return () => {
      if (items.current.get(id) === entry) items.current.delete(id)
    }
  }, [])

  const rebase = (g: Gesture) => {
    const entry = items.current.get(g.id)
    if (!entry) return
    g.base = readTransform(entry)
    const pts = [...g.pointers.values()]
    g.startC = centroid(pts)
    g.startD = pts.length >= 2 ? Math.max(1, dist(pts[0], pts[1])) : 1
    g.lastA = pts.length >= 2 ? angle(pts[0], pts[1]) : 0
    g.accA = 0
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.isPrimary) {
      // 새 첫 손가락 = 화면에 닿아 있던 손가락이 없다는 뜻. 놓친 pointerup 으로 남은 기록은 버린다
      ignored.current.clear()
      const stale = gesture.current
      if (stale) {
        window.clearTimeout(stale.longTimer)
        gesture.current = null
        setActiveId(null)
      }
    }
    if (ignored.current.size) {
      // 양보한 손가락이 아직 화면에 있으면, 새로 닿은 손가락도 같은 묶음으로 보고 무시
      ignored.current.add(e.pointerId)
      return
    }
    let g = gesture.current
    if (!g) {
      if (!e.isPrimary && limits.current.shouldBlockStart?.()) return
      const itemEl = (e.target as Element).closest<HTMLElement>('[data-transform-item]')
      const id = itemEl?.dataset.transformItem
      const entry = id ? items.current.get(id) : undefined
      if (!id || !entry || entry.props.current?.movable === false) return
      g = {
        id,
        pointers: new Map(),
        base: readTransform(entry),
        startC: { x: 0, y: 0 },
        startD: 1,
        lastA: 0,
        accA: 0,
        moved: false,
        t0: e.timeStamp,
        maxPointers: 0,
        longTimer: undefined,
        longFired: false,
      }
      gesture.current = g
      entry.mv.z.set(++zTop.current)
      setActiveId(id)
      const p = entry.props.current
      p?.onGestureStart?.()
      if (p?.onLongPress) {
        const started = g
        g.longTimer = window.setTimeout(() => {
          if (gesture.current === started && !started.moved && started.pointers.size === 1) {
            started.longFired = true
            items.current.get(started.id)?.props.current?.onLongPress?.()
          }
        }, p.longPressMs ?? 550)
      }
    } else if (g.pointers.size >= 2) {
      return
    } else if (limits.current.pinch === 'same-item') {
      const onSame = (e.target as Element).closest<HTMLElement>('[data-transform-item]')?.dataset.transformItem === g.id
      if (!onSame) {
        ignored.current.add(e.pointerId)
        yieldGesture(g)
        return
      }
    }
    capturePointer(e.currentTarget, e.pointerId)
    g.pointers.set(e.pointerId, toLocal(e.clientX, e.clientY))
    g.maxPointers = Math.max(g.maxPointers, g.pointers.size)
    rebase(g)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    if (!g || !g.pointers.has(e.pointerId)) return
    g.pointers.set(e.pointerId, toLocal(e.clientX, e.clientY))
    const entry = items.current.get(g.id)
    if (!entry) return

    const pts = [...g.pointers.values()]
    const c = centroid(pts)
    let x = g.base.x + (c.x - g.startC.x)
    let y = g.base.y + (c.y - g.startC.y)
    let scale = g.base.scale
    let rotate = g.base.rotate

    if (pts.length >= 2) {
      const { minScale: lo, maxScale: hi } = limits.current
      scale = clamp(g.base.scale * (dist(pts[0], pts[1]) / g.startD), lo, hi)
      const a = angle(pts[0], pts[1])
      g.accA += normalizeRad(a - g.lastA)
      g.lastA = a
      rotate = g.base.rotate + (g.accA * 180) / Math.PI
      g.moved = true
    } else if (Math.hypot(c.x - g.startC.x, c.y - g.startC.y) > 6) {
      g.moved = true
    }
    if (g.moved && g.longTimer !== undefined) {
      window.clearTimeout(g.longTimer)
      g.longTimer = undefined
    }

    const canvas = canvasRef.current
    const el = entry.getElement()
    if (limits.current.keepInside && canvas && el) {
      const w = el.offsetWidth
      const h = el.offsetHeight
      x = clamp(x, -w / 2, canvas.offsetWidth - w / 2)
      y = clamp(y, -h / 2, canvas.offsetHeight - h / 2)
    }

    entry.mv.x.set(x)
    entry.mv.y.set(y)
    entry.mv.scale.set(scale)
    entry.mv.rotate.set(rotate)
  }

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (ignored.current.delete(e.pointerId)) return
    const g = gesture.current
    if (!g || !g.pointers.has(e.pointerId)) return
    g.pointers.delete(e.pointerId)
    if (g.pointers.size > 0) {
      rebase(g)
      return
    }
    window.clearTimeout(g.longTimer)
    gesture.current = null
    setActiveId(null)
    const entry = items.current.get(g.id)
    if (!entry) return
    const p = entry.props.current
    const isTap =
      e.type === 'pointerup' && !g.moved && !g.longFired && g.maxPointers === 1 && e.timeStamp - g.t0 < 350
    if (isTap) p?.onTap?.()
    else if (g.moved) p?.onChangeEnd?.(readTransform(entry))
  }

  useEffect(
    () => () => {
      if (gesture.current) window.clearTimeout(gesture.current.longTimer)
    },
    [],
  )

  // ── 마우스·트랙패드 (맥에서 테스트할 때) ─────────────────────
  // 트랙패드 핀치(ctrl + 휠) = 크기, ⌥(Option) + 휠 = 회전, 그냥 휠 = 크기 (plainWheel='ignore' 면 바깥으로 넘김)
  // Safari 트랙패드 핀치·회전 제스처 = 크기·회전. 처리한 이벤트는 바깥(화면 이동 등)으로 번지지 않게 막는다.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const itemAt = (target: EventTarget | null) => {
      const el = (target as Element | null)?.closest?.<HTMLElement>('[data-transform-item]')
      const id = el?.dataset.transformItem
      const entry = id ? items.current.get(id) : undefined
      return id && entry && entry.props.current?.movable !== false ? { id, entry } : null
    }
    const begin = (id: string, entry: ItemEntry) => {
      entry.mv.z.set(++zTop.current)
      setActiveId(id)
    }
    const finish = (id: string) => {
      setActiveId(null)
      const entry = items.current.get(id)
      if (entry) entry.props.current?.onChangeEnd?.(readTransform(entry))
    }

    let wheel: { id: string; timer: number } | null = null
    let pinch: { id: string; base: Transform } | null = null

    const onWheel = (e: WheelEvent) => {
      if (gesture.current || pinch) return
      if (!e.ctrlKey && !e.altKey && limits.current.plainWheel === 'ignore') return
      const hit = itemAt(e.target)
      if (!hit) return
      e.preventDefault()
      e.stopPropagation()
      if (!wheel || wheel.id !== hit.id) {
        if (wheel) {
          window.clearTimeout(wheel.timer)
          finish(wheel.id)
        }
        begin(hit.id, hit.entry)
        wheel = { id: hit.id, timer: 0 }
      }
      const current = wheel
      window.clearTimeout(current.timer)
      current.timer = window.setTimeout(() => {
        wheel = null
        finish(current.id)
      }, 220)

      const unit = e.deltaMode === 1 ? 16 : 1
      const dx = e.deltaX * unit
      const dy = e.deltaY * unit
      const mv = hit.entry.mv
      if (e.altKey) {
        mv.rotate.set(mv.rotate.get() + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.25)
      } else {
        const { minScale: lo, maxScale: hi } = limits.current
        // 트랙패드 핀치(ctrlKey)는 delta 가 작게 들어온다
        const k = e.ctrlKey ? 0.01 : 0.002
        mv.scale.set(clamp(mv.scale.get() * Math.exp(-dy * k), lo, hi))
      }
    }

    // Safari(맥) 트랙패드 핀치·회전. 아이패드에서는 손가락 핀치를 pointer 로 처리하므로 쓰지 않는다.
    const onGestureStart = (e: Event) => {
      if (gesture.current) return
      const hit = itemAt(e.target)
      if (!hit) return
      e.preventDefault()
      e.stopPropagation()
      begin(hit.id, hit.entry)
      pinch = { id: hit.id, base: readTransform(hit.entry) }
    }
    const onGestureChange = (e: Event) => {
      if (!pinch) return
      e.preventDefault()
      e.stopPropagation()
      const entry = items.current.get(pinch.id)
      if (!entry) return
      const g = e as Event & { scale: number; rotation: number }
      const { minScale: lo, maxScale: hi } = limits.current
      entry.mv.scale.set(clamp(pinch.base.scale * g.scale, lo, hi))
      entry.mv.rotate.set(pinch.base.rotate + g.rotation)
    }
    const onGestureEnd = (e: Event) => {
      if (!pinch) return
      e.preventDefault()
      e.stopPropagation()
      const id = pinch.id
      pinch = null
      finish(id)
    }

    const useTrackpadGestures = navigator.maxTouchPoints === 0
    canvas.addEventListener('wheel', onWheel, { passive: false })
    if (useTrackpadGestures) {
      canvas.addEventListener('gesturestart', onGestureStart)
      canvas.addEventListener('gesturechange', onGestureChange)
      canvas.addEventListener('gestureend', onGestureEnd)
    }
    return () => {
      if (wheel) window.clearTimeout(wheel.timer)
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('gesturestart', onGestureStart)
      canvas.removeEventListener('gesturechange', onGestureChange)
      canvas.removeEventListener('gestureend', onGestureEnd)
    }
  }, [limits])

  return (
    <RegistryCtx.Provider value={register}>
      <LimitsCtx.Provider value={limitsCtx}>
      <ActiveCtx.Provider value={activeId}>
        <div
          {...rest}
          ref={canvasRef}
          className={cx(styles.canvas, className)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          {children}
        </div>
      </ActiveCtx.Provider>
      </LimitsCtx.Provider>
    </RegistryCtx.Provider>
  )
}

export function TransformItem(props: TransformItemProps) {
  const register = useContext(RegistryCtx)
  if (!register) throw new Error('<TransformItem> 은 <TransformCanvas> 안에서만 쓸 수 있습니다')
  const active = useContext(ActiveCtx) === props.id
  const latest = useLatest(props)
  const ref = useRef<HTMLDivElement>(null)

  const x = useMotionValue(props.initial?.x ?? 0)
  const y = useMotionValue(props.initial?.y ?? 0)
  const scale = useMotionValue(props.initial?.scale ?? 1)
  const rotate = useMotionValue(props.initial?.rotate ?? 0)
  const z = useMotionValue(1)
  const mv = useMemo(() => ({ x, y, scale, rotate, z }), [x, y, scale, rotate, z])
  const lim = useContext(LimitsCtx)
  const controls = useMemo<TransformItemControls>(
    () => ({
      mv,
      clampScale: (v) => clamp(v, lim?.minScale ?? 0, lim?.maxScale ?? Infinity),
      bringToFront: () => {
        if (lim) z.set(lim.front())
      },
      commit: () => latest.current.onChangeEnd?.({ x: x.get(), y: y.get(), scale: scale.get(), rotate: rotate.get() }),
    }),
    [mv, lim, latest, x, y, scale, rotate, z],
  )

  useEffect(
    () => register(props.id, { mv, getElement: () => ref.current, props: latest }),
    [register, props.id, mv, latest],
  )

  return (
    <motion.div
      ref={ref}
      data-transform-item={props.id}
      className={cx(styles.item, props.className)}
      style={{ ...props.style, x, y, scale, rotate, zIndex: z }}
    >
      <motion.div
        className={styles.lift}
        data-active={active || undefined}
        animate={{ scale: active ? 1.04 : 1 }}
        transition={{ type: 'spring', stiffness: 600, damping: 30 }}
      >
        <ItemCtx.Provider value={controls}>{props.children}</ItemCtx.Provider>
      </motion.div>
    </motion.div>
  )
}

function readTransform(e: ItemEntry): Transform {
  return { x: e.mv.x.get(), y: e.mv.y.get(), scale: e.mv.scale.get(), rotate: e.mv.rotate.get() }
}

function centroid(pts: Point[]): Point {
  if (pts.length === 0) return { x: 0, y: 0 }
  const sum = pts.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y }), { x: 0, y: 0 })
  return { x: sum.x / pts.length, y: sum.y / pts.length }
}

function dist(a: Point, b: Point) {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function angle(a: Point, b: Point) {
  return Math.atan2(b.y - a.y, b.x - a.x)
}

function normalizeRad(r: number) {
  while (r > Math.PI) r -= 2 * Math.PI
  while (r < -Math.PI) r += 2 * Math.PI
  return r
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}
