import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { capturePointer } from '../../touch/capture'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { DotArrow } from './DotArrow'
import { BUBBLE_SIZE, KEYWORD_BUBBLES, KEYWORDS, type KeywordBubble } from './keywordData'
import styles from './Keywords.module.css'
import { usePrequestion } from '../prequestion/prequestionStore'
import { useKeywords } from './keywordStore'
import { gridSlot, useFallingBubbles } from './useFallingBubbles'

/** 탭으로 볼 움직임·시간 한계 (design px, ms) */
const TAP_SLOP = 10
const TAP_MAX_MS = 350

/**
 * 오늘의 키워드 정리 — 큰 화면(본체). Figma "본체 - 오늘의 키워드 정리" (1500:13254).
 * 오늘 나온 생각들이 종류별 색 동그라미 — 처음엔 오와 열을 맞춰 나타났다가 중력으로 떨어져 쌓인다
 * (최대 ±45° 까지만 기울어 글씨가 늘 읽힌다. 값은 useFallingBubbles 의 FALL).
 * 손가락·마우스로 잡아 끌어 올렸다 놓으면 다시 떨어진다 (휙 던지면 던진 방향으로).
 * 동그라미를 톡 누르면(끌지 않고) 그 생각이 나온 일기 부분을 보여 주는 상세 화면으로.
 * - 왼쪽 위 < : 메인 로비로
 * - 오른쪽 위 → : '오늘의 나' 만들러 가기
 */
export function KeywordsMain() {
  const go = useFlow((s) => s.go)
  const open = useKeywords((s) => s.open)
  // 상세에서 돌아왔으면 동그라미들은 다시 떨어지지 않고 그 자리 그대로
  const [resume] = useState(() => useKeywords.getState().consumeReturning())
  const falling = useFallingBubbles(KEYWORD_BUBBLES.length, BUBBLE_SIZE, resume)
  /** 누른 손가락마다 처음 자리·시각 — 거의 안 움직이고 짧게 떼면 "탭" */
  const presses = useRef(new Map<number, { x: number; y: number; t: number; i: number }>())
  const screen = useRef<HTMLDivElement>(null)

  /** 화면 좌표 → 큰 화면 design px */
  const toBoard = (e: ReactPointerEvent) => {
    const r = screen.current!.getBoundingClientRect()
    const k = r.width / 639
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }
  const grabHandlers = (i: number): GrabHandlers => ({
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      capturePointer(e.currentTarget, e.pointerId)
      const p = toBoard(e)
      presses.current.set(e.pointerId, { ...p, t: e.timeStamp, i })
      falling.grab(i, e.pointerId, p)
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const p = toBoard(e)
      const s = presses.current.get(e.pointerId)
      if (s && Math.hypot(p.x - s.x, p.y - s.y) > TAP_SLOP) presses.current.delete(e.pointerId)
      falling.move(e.pointerId, p)
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      falling.release(e.pointerId)
      const s = presses.current.get(e.pointerId)
      presses.current.delete(e.pointerId)
      if (s && e.timeStamp - s.t < TAP_MAX_MS) {
        open(KEYWORD_BUBBLES[s.i].id)
        go('keyword-detail')
      }
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => {
      presses.current.delete(e.pointerId)
      falling.release(e.pointerId)
    },
  })

  return (
    <div ref={screen} className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />

      {KEYWORD_BUBBLES.map((b, i) => (
        <Bubble key={b.id} b={b} index={i} bodyRef={falling.setRef(i)} handlers={grabHandlers(i)} />
      ))}

      <Pressable className={styles.back} aria-label="뒤로" onPress={() => go('lobby')}>
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
      <span className={styles.nextLabel}>‘오늘의 나' 만들러 가기</span>
      <Pressable className={styles.nextButton} aria-label="‘오늘의 나' 만들러 가기" onPress={() => {
          usePrequestion.getState().start()
          go('prequestion')
        }}>
        <DotArrow />
      </Pressable>
    </div>
  )
}

function Bubble({
  b,
  index,
  bodyRef,
  handlers,
}: {
  b: KeywordBubble
  index: number
  bodyRef: (el: HTMLElement | null) => void
  handlers: GrabHandlers
}) {
  const k = KEYWORDS[b.kind]
  // 처음 자리 = 줄 맞춘 칸 (그다음은 물리 계산이 transform 을 직접 바꾼다)
  const p = gridSlot(index, BUBBLE_SIZE)
  return (
    <div
      ref={bodyRef}
      {...handlers}
      className={styles.bubble}
      style={{
        left: 0,
        top: 0,
        background: k.color,
        transform: `translate(${p.x - BUBBLE_SIZE / 2}px, ${p.y - BUBBLE_SIZE / 2}px)`,
      }}
    >
      <span className={styles.bubbleTag}>{b.tag}</span>
      <p className={styles.bubbleText} style={b.textWidth ? { width: b.textWidth } : undefined}>
        {b.text}
      </p>
    </div>
  )
}

/** 동그라미에 붙는 잡기 이벤트 묶음 */
interface GrabHandlers {
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void
}
