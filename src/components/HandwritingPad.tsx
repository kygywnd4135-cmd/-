import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react'
import { cx } from '../lib/cx'
import { recognizeHandwriting, type InkStroke } from '../lib/handwriting'
import { capturePointer } from '../touch/capture'
import { useLatest } from '../touch/useLatest'
import styles from './HandwritingPad.module.css'

export interface HandwritingPadHandle {
  /** 쉬는 시간을 기다리지 않고 지금 있는 잉크를 바로 글자로 바꾼다 (쓰는 중이면 손을 뗄 때까지 기다림) */
  flush(): void
}

export interface HandwritingPadProps {
  ref?: Ref<HandwritingPadHandle>
  /** 쓰는 영역 크기 (design px) — 부모를 꽉 채운다고 가정 */
  width: number
  height: number
  /** 인식된 글자 (가장 가능성 높은 후보) */
  onText: (text: string) => void
  /** 그리지 않고 짧게 눌렀을 때 */
  onTap?: () => void
  /** 그리지 않고 꾹 눌렀다 뗐을 때 (0.45초 이상) — 키보드 열기 등에 사용 */
  onLongPress?: () => void
  /** 잉크가 있는지 (쓰는 중인지) 알려 줌 — 안내 글씨 숨기기 등 */
  onWritingChange?: (writing: boolean) => void
  /** 이미 쓰여 있는 글 (인식 정확도용) */
  preContext?: string
  language?: string
  /** 마지막 획 뒤 이만큼 쉬면 인식 (ms) */
  idleMs?: number
  inkColor?: string
  className?: string
  style?: CSSProperties
}

interface LiveStroke extends InkStroke {
  t0: number
}

const TAP_SLOP = 6 // design px
const TAP_MAX_MS = 300
const LONG_PRESS_MS = 450

/**
 * 손가락·Apple Pencil·마우스로 쓰는 손글씨 칸.
 * 쓰는 동안 잉크를 보여 주고, 잠깐 멈추면 글자로 바꿔 onText 로 넘긴 뒤 잉크를 지운다.
 */
export function HandwritingPad({
  ref,
  width,
  height,
  onText,
  onTap,
  onLongPress,
  onWritingChange,
  preContext,
  language = 'ko',
  idleMs = 900,
  inkColor = 'rgba(0, 0, 0, 0.7)',
  className,
  style,
}: HandwritingPadProps) {
  const el = useRef<HTMLDivElement>(null)
  const strokes = useRef<LiveStroke[]>([])
  const active = useRef<{ pointerId: number; stroke: LiveStroke; x0: number; y0: number; moved: boolean } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const abort = useRef<AbortController | null>(null)
  /** 지금 글자로 바꾸는 중인 잉크 */
  const inflight = useRef<LiveStroke[] | null>(null)
  const [, redraw] = useState(0)
  const [status, setStatus] = useState<'idle' | 'recognizing' | 'error'>('idle')
  const latest = useLatest({ onText, onTap, onLongPress, onWritingChange, preContext, language })

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      abort.current?.abort()
    },
    [],
  )

  const setWriting = (w: boolean) => latest.current.onWritingChange?.(w)

  const toLocal = (e: ReactPointerEvent) => {
    const r = el.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * width, y: ((e.clientY - r.top) / r.height) * height }
  }

  const clearInk = () => {
    strokes.current = []
    redraw((n) => n + 1)
    setWriting(false)
  }

  const recognize = async () => {
    const ink = strokes.current
    if (!ink.length) return
    abort.current?.abort()
    const ac = new AbortController()
    abort.current = ac
    inflight.current = ink
    setStatus('recognizing')
    try {
      const { preContext: pre, language: lang } = latest.current
      const candidates = await recognizeHandwriting(ink, { width, height, language: lang, preContext: pre, signal: ac.signal })
      if (ac.signal.aborted) return
      inflight.current = null
      // 앞 공백은 남긴다 (이어 쓴 단어 사이 띄어쓰기를 엔진이 넣어 줌)
      const best = candidates[0]?.replace(/\s+$/, '')
      // 글자를 먼저 넘기고 잉크를 지운다 (잉크가 사라졌다는 알림보다 글자가 먼저 가야 기다리던 쪽이 받는다)
      if (best) latest.current.onText(best)
      // 인식하는 동안 새로 쓴 획이 없을 때만 지운다
      if (strokes.current === ink) clearInk()
      setStatus('idle')
    } catch (err) {
      if (ac.signal.aborted) return
      inflight.current = null
      console.warn(err)
      setStatus('error')
      window.setTimeout(() => {
        if (strokes.current === ink) clearInk()
        setStatus('idle')
      }, 1500)
    }
  }

  useImperativeHandle(ref, () => ({
    flush() {
      // 쓰는 중(손가락이 닿아 있음)이면 그대로 둔다 — 손을 떼면 평소처럼 잠깐 뒤 인식된다
      if (active.current || !strokes.current.length || inflight.current === strokes.current) return
      window.clearTimeout(timer.current)
      void recognize()
    },
  }))

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (active.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    capturePointer(e.currentTarget, e.pointerId)
    window.clearTimeout(timer.current)
    abort.current?.abort()
    if (status !== 'idle') setStatus('idle')
    const p = toLocal(e)
    const stroke: LiveStroke = { xs: [p.x], ys: [p.y], ts: [0], t0: e.timeStamp }
    active.current = { pointerId: e.pointerId, stroke, x0: p.x, y0: p.y, moved: false }
    strokes.current = [...strokes.current, stroke]
    redraw((n) => n + 1)
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const a = active.current
    if (!a || a.pointerId !== e.pointerId) return
    // 펜슬·트랙패드는 한 이벤트에 여러 점을 묶어 보낸다 — 다 써야 획이 매끄럽다
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const r = el.current!.getBoundingClientRect()
      const x = ((ev.clientX - r.left) / r.width) * width
      const y = ((ev.clientY - r.top) / r.height) * height
      a.stroke.xs.push(x)
      a.stroke.ys.push(y)
      a.stroke.ts.push(ev.timeStamp - a.stroke.t0)
      if (!a.moved && Math.hypot(x - a.x0, y - a.y0) > TAP_SLOP) {
        a.moved = true
        setWriting(true)
      }
    }
    redraw((n) => n + 1)
  }

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const a = active.current
    if (!a || a.pointerId !== e.pointerId) return
    active.current = null
    const isOnlyStroke = strokes.current.length === 1
    const held = e.timeStamp - a.stroke.t0
    if (!a.moved && isOnlyStroke && e.type === 'pointerup') {
      if (held < TAP_MAX_MS) {
        // 그리지 않고 짧게 누름 → 탭
        clearInk()
        latest.current.onTap?.()
        return
      }
      if (held >= LONG_PRESS_MS && latest.current.onLongPress) {
        // 그리지 않고 꾹 누름 → 길게 누르기
        clearInk()
        latest.current.onLongPress()
        return
      }
    }
    setWriting(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(recognize, idleMs)
  }

  return (
    <div
      ref={el}
      className={cx(styles.pad, className)}
      style={style}
      data-status={status}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <svg className={styles.ink} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden>
        {strokes.current.map((s, i) => (
          <path key={i} d={toPath(s)} stroke={inkColor} />
        ))}
      </svg>
      {status === 'recognizing' && <span className={styles.status}>인식 중…</span>}
      {status === 'error' && <span className={styles.status}>인식 실패 · 인터넷 연결을 확인해 주세요</span>}
    </div>
  )
}

function toPath(s: InkStroke) {
  if (s.xs.length === 1) return `M${s.xs[0]} ${s.ys[0]}l0.01 0`
  let d = `M${s.xs[0].toFixed(1)} ${s.ys[0].toFixed(1)}`
  for (let i = 1; i < s.xs.length; i++) d += `L${s.xs[i].toFixed(1)} ${s.ys[i].toFixed(1)}`
  return d
}
