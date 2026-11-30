import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { capturePointer } from '../../touch/capture'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { DIARY, getBubble } from './keywordData'
import { useKeywords } from './keywordStore'
import styles from './KeywordDetail.module.css'

/** 글 줄 높이 (32px × 170%) */
const LINE_H = 54.4
/** 형광펜 띠 — 줄 상자 안에서의 위치·높이 (Figma: 줄 위 98 → 띠 109~147) */
const BAND = { top: 11, height: 38, padL: 6, padR: 4 }
/** 스크롤 영역 위 끝 (= 스크롤 막대 위 끝) 과 형광펜이 처음 보일 자리 (Figma 109) */
const VIEW_TOP = 76
const QUOTE_AT = 109
/** 스크롤 막대 동그라미 (트랙 (619, 76) 5×363 위, 지름 19) — 맨 위일 때 87, 맨 아래일 때 409 */
const THUMB = { size: 19, min: 87, max: 76 + 363 - 11 - 19 }

interface Band {
  left: number
  top: number
  width: number
}

/**
 * 오늘의 키워드 정리 – 상세, 큰 화면. Figma "본체 - 오늘의 키워드 정리 - 상세" (1500:13623).
 * 그날 쓴 일기에서 이 생각이 나온 부분만 진하게 + 형광펜, 나머지는 흐리게.
 * 처음 열면 그 부분이 Figma 자리(위에서 109)에 오도록 스크롤되어 있다.
 */
export function KeywordDetailMain() {
  const go = useFlow((s) => s.go)
  const b = getBubble(useKeywords((s) => s.openId))
  const scroller = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLSpanElement>(null)
  const [bands, setBands] = useState<Band[]>([])
  const [progress, setProgress] = useState(0)

  const quote = b?.quote ?? ''
  const at = quote ? DIARY.text.indexOf(quote) : -1
  const before = at >= 0 ? DIARY.text.slice(0, at) : DIARY.text
  const after = at >= 0 ? DIARY.text.slice(at + quote.length) : ''

  // 형광펜 띠를 글자 줄마다 계산 (글꼴이 늦게 와도 다시 계산), 그 부분이 보이게 스크롤
  useLayoutEffect(() => {
    let alive = true
    const measure = () => {
      const m = mark.current
      const host = body.current
      const sc = scroller.current
      if (!alive || !m || !host || !sc) return
      const hr = host.getBoundingClientRect()
      const k = hr.width / host.offsetWidth
      const lines = new Map<number, { l: number; r: number }>()
      for (const rect of m.getClientRects()) {
        if (rect.width < 1) continue
        const line = Math.floor(((rect.top + rect.height / 2 - hr.top) / k) / LINE_H)
        const l = (rect.left - hr.left) / k
        const r = (rect.right - hr.left) / k
        const cur = lines.get(line)
        lines.set(line, cur ? { l: Math.min(cur.l, l), r: Math.max(cur.r, r) } : { l, r })
      }
      const next = [...lines.entries()]
        .sort((a, z) => a[0] - z[0])
        .map(([line, { l, r }]) => ({ left: l - BAND.padL, top: line * LINE_H + BAND.top, width: r - l + BAND.padL + BAND.padR }))
      setBands(next)
      if (next[0]) {
        // 형광펜 첫 줄이 Figma 자리(109)에 오도록 — 맨 위 문장이면 0
        const textTop = host.offsetTop
        sc.scrollTop = Math.max(0, textTop + next[0].top - (QUOTE_AT - VIEW_TOP))
      }
    }
    measure()
    void document.fonts?.ready.then(measure)
    return () => {
      alive = false
    }
  }, [quote])

  const onScroll = () => {
    const sc = scroller.current
    if (!sc) return
    const max = sc.scrollHeight - sc.clientHeight
    setProgress(max > 0 ? sc.scrollTop / max : 0)
  }

  // 스크롤 막대 동그라미를 끌어서 스크롤 (손가락·마우스)
  const drag = useRef<{ id: number; y0: number; s0: number } | null>(null)
  const stageY = (e: ReactPointerEvent) => {
    const sc = scroller.current!
    const k = sc.getBoundingClientRect().width / sc.offsetWidth
    return e.clientY / k
  }
  const thumbDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    capturePointer(e.currentTarget, e.pointerId)
    drag.current = { id: e.pointerId, y0: stageY(e), s0: scroller.current!.scrollTop }
  }
  const thumbMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const sc = scroller.current
    if (!d || d.id !== e.pointerId || !sc) return
    const max = sc.scrollHeight - sc.clientHeight
    sc.scrollTop = d.s0 + ((stageY(e) - d.y0) / (THUMB.max - THUMB.min)) * max
  }
  const thumbUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null
  }

  if (!b) return null

  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />

      {/* 위쪽 흰 판: 날짜 + 일기 */}
      <div className={styles.panel}>
        <div ref={scroller} className={`${styles.scroller} scroll-y`} onScroll={onScroll}>
          <div ref={body} className={styles.diary}>
            {bands.map((band, i) => (
              <div key={`b${i}`} className={styles.band} style={band} />
            ))}
            {bands.length > 0 && <Handles bands={bands} />}
            <p className={styles.diaryText}>
              {before}
              <span ref={mark} className={styles.quote}>
                {quote}
              </span>
              {after}
            </p>
          </div>
        </div>

        <Pressable className={styles.back} aria-label="뒤로" onPress={() => go('keywords')}>
          <img src={chevronSvg} alt="" draggable={false} />
        </Pressable>
        <span className={styles.date}>{DIARY.date}</span>

        <div className={styles.track} />
        <div
          className={styles.thumb}
          style={{ top: THUMB.min + progress * (THUMB.max - THUMB.min) }}
          onPointerDown={thumbDown}
          onPointerMove={thumbMove}
          onPointerUp={thumbUp}
          onPointerCancel={thumbUp}
        />
      </div>

      {/* 아래 한마디 */}
      <p className={styles.insight}>{b.insight}</p>
    </div>
  )
}

/** 글자 선택처럼 생긴 노란 손잡이 — 시작(첫 줄 왼쪽, 아래 점) · 끝(마지막 줄 오른쪽, 위 점) */
function Handles({ bands }: { bands: Band[] }) {
  const first = bands[0]
  const last = bands[bands.length - 1]
  const barTop = (band: Band) => band.top - 3
  const lx = first.left - 2
  const rx = last.left + last.width - 1
  return (
    <>
      <div className={styles.handleBar} style={{ left: lx, top: barTop(first) }} />
      <div className={styles.handleDot} style={{ left: lx - 2, top: first.top + BAND.height }} />
      <div className={styles.handleBar} style={{ left: rx, top: barTop(last) }} />
      <div className={styles.handleDot} style={{ left: rx - 2, top: barTop(last) - 4 }} />
    </>
  )
}
