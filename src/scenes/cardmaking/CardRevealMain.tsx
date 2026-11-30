import { useEffect, useRef, useState } from 'react'
import { animate as animateValue, motion, useAnimate, useTransform } from 'motion/react'
import { CardSlot } from '../../cards/CardSlot'
import { CARD_SIZE } from '../../cards/cards'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import { usePress } from '../../touch/usePress'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { countByKind, KEYWORD_ORDER, KEYWORDS } from '../keywords/keywordData'
import { PRE_QUESTIONS } from '../prequestion/prequestionData'
import { usePrequestion } from '../prequestion/prequestionStore'
import { cx } from '../../lib/cx'
import { StoryNews } from '../story/StoryNews'
import { cardDocked, cardReveal, DOCK_AT } from './cardProgress'
import styles from './CardMaking.module.css'

/** 뒷면 카드 277×373 (181, 217) / 앞면 카드 437×591.95 (100, 66.9) — Figma 1500:12913 / 1500:15748 */
const BACK = { x: 181, y: 217, w: 277, h: 373 }
const FRONT = { x: 100, y: 66.9, w: CARD_SIZE.large.width, h: CARD_SIZE.large.height }
/** 동그라미 4개 (지름 62): 뒷면에서는 카드에 걸친 검정 → 앞면에서는 화면 양쪽으로 촥 벌어진 초록 */
const SPOTS = [
  { from: [127, 265], to: [-24, 143], behind: true },
  { from: [208, 265], to: [57, 143], behind: false },
  { from: [366, 490], to: [512, 540], behind: true },
  { from: [447, 490], to: [593, 540], behind: false },
] as const

/** 오늘 가장 많이 나온 생각의 색 — 같으면 작은 화면 칸 순서(미래상황 걱정 → …)대로 */
export function topKeywordColor() {
  const n = countByKind()
  const top = KEYWORD_ORDER.reduce((best, k) => (n[k] > n[best] ? k : best), KEYWORD_ORDER[0])
  return KEYWORDS[top].color
}

const POP = { type: 'spring', stiffness: 420, damping: 18 } as const
/** 뒤집기 — 뒷면은 가속하며 휙, 앞면은 탄력 있게 쏵 (살짝 넘쳤다 돌아옴) */
const FLIP = {
  out: { duration: 0.16, ease: [0.6, 0, 1, 0.5] },
  in: { type: 'spring', stiffness: 260, damping: 19, mass: 0.9 },
} as const
const HIDDEN = { opacity: 0 } as const
const FRONT_START = { opacity: 0, transform: 'rotateY(-90deg)' } as const
const OPEN = { type: 'spring', stiffness: 320, damping: 17 } as const

/** back: 뒷면 / turning: 뒷면이 돌아가는 중 / opening: 앞면이 돌며 커지는 중 / front: 앞면 */
type Phase = 'back' | 'turning' | 'opening' | 'front'

/**
 * 카드 뒷면 → 뒤집기 → 앞면 (이야기 소개). Figma 1500:12913 → 1500:15748.
 * - 뒷면: 오늘 가장 많았던 생각의 색 카드 + 검은 동그라미 + click!
 * - 카드(또는 click!)를 누르면: 카드가 뒤집히며 커지고, 화면은 검정으로, 검은 동그라미들은 초록이 되어 양옆으로 촥 열린다.
 *   작은 화면 별 카드는 토끼 얼굴로 바뀐다.
 * - 앞면: 오늘의 나 카드(토끼) + 아래 Scroll — 여기서부터 아래로 스크롤하면 오늘의 이야기 4컷 (이야기 뉴스, 1500:16095)
 */
export function CardRevealMain() {
  const go = useFlow((s) => s.go)
  const [color] = useState(topKeywordColor)
  const [phase, setPhase] = useState<Phase>('back')
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    cardReveal.set(0)
    cardDocked.set(0)
  }, [])

  // 이야기(흰 화면)가 보이기 시작하면 카드가 작은 화면으로 올라가고, 다시 위로 스크롤하면 내려온다
  const docked = useRef(false)
  const onScroll = () => {
    const top = scroller.current?.scrollTop ?? 0
    const next = docked.current ? top > DOCK_AT.down : top > DOCK_AT.up
    if (next === docked.current) return
    docked.current = next
    void animateValue(cardDocked, next ? 1 : 0, { type: 'spring', stiffness: 170, damping: 22 })
  }
  // 큰 화면 카드는 위로 휙 올라가며 작아지고 사라진다
  const flyY = useTransform(cardDocked, [0, 1], [0, -620])
  const flyScale = useTransform(cardDocked, [0, 1], [1, 0.7])
  const flyFade = useTransform(cardDocked, [0, 0.8, 1], [1, 1, 0])

  const flip = async () => {
    if (phase !== 'back') return
    setPhase('turning')
    const k = BACK.w / FRONT.w
    const dx = BACK.x + BACK.w / 2 - (FRONT.x + FRONT.w / 2)
    const dy = BACK.y + BACK.h / 2 - (FRONT.y + FRONT.h / 2)

    // 배경이 검게, 제목·배지는 사라지고, 동그라미는 초록이 되며 바깥으로
    void animate('[data-night]', { opacity: 1 }, { duration: 0.35, ease: 'easeOut' })
    void animate('[data-hide-on-flip]', { opacity: 0, scale: 0.6 }, { duration: 0.14 })
    SPOTS.forEach((s, i) => {
      void animate(
        `[data-spot="${i}"]`,
        { x: s.to[0] - s.from[0], y: s.to[1] - s.from[1], backgroundColor: color },
        { ...OPEN, delay: 0.08 + (i % 2) * 0.04 },
      )
    })
    void animateValue(cardReveal, 1, { duration: 0.45, delay: 0.2, ease: 'easeOut' })

    // 뒷면이 가속하며 휙 돌아 사라지고 (반 바퀴)
    await animate('[data-back-card]', { rotateY: 90, scale: 1.06 }, FLIP.out)
    // 앞면부터는 Figma 처럼 동그라미 두 개(왼쪽 바깥·오른쪽 안쪽)가 카드 뒤로
    setPhase('opening')
    // 앞면이 같은 자리·크기에서 이어서 쏵 돌며 커진다 (살짝 넘쳤다 제자리)
    await animate('[data-front-card]', { opacity: 1 }, { duration: 0 })
    await animate(
      '[data-front-card]',
      { rotateY: [-90, 0], rotateZ: [-5, 0], scale: [k, 1], x: [dx, 0], y: [dy, 0] },
      FLIP.in,
    )
    setPhase('front')
  }
  const { pressHandlers } = usePress({ onPress: flip })

  return (
    <div className={styles.screen}>
    {/* 앞면이 나오면 아래로 스크롤 — 이야기 4컷 */}
    <div
      ref={scroller}
      className={cx(styles.revealScroller, phase === 'front' && 'scroll-y')}
      // 뒤집기 전에는 스크롤 잠금 (클래스보다 우선하도록 직접 지정)
      style={{ overflowY: phase === 'front' ? 'auto' : 'hidden' }}
      onScroll={onScroll}
    >
    <div ref={scope} className={styles.intro}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />
      {/* 앞면 배경 (검정) */}
      {/* 시작 모습만 정해 두고 바꾸는 것은 뒤집기 애니메이션이 한다 (React 가 다시 그려도 덮어쓰지 않게 고정값) */}
      <div data-night className={styles.night} style={HIDDEN}>
        {/* Figma: 검정 위에 같은 격자 (40%) */}
        <GridBackground offsetX={19.56} offsetY={40.85} background="#000" lineColor="rgba(230, 230, 230, 0.4)" />
      </div>

      <motion.h1 data-hide-on-flip className={styles.title} style={{ left: 319 }}>
        카드를 뒤집어보세요
      </motion.h1>

      <motion.div className={styles.flipStage} style={{ y: flyY, scale: flyScale, opacity: flyFade }}>
        {/* 뒷면 */}
        <motion.div
          {...(phase === 'back' ? pressHandlers : {})}
          data-back-card
          className={styles.backCard}
          role="button"
          aria-label="카드 뒤집기"
          // 만드는 중 카드(흰색)에서 색이 차오르며 나타난다
          initial={{ backgroundColor: '#ffffff' }}
          animate={{ backgroundColor: color }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
        {/* 앞면 — 오늘의 나 카드 */}
        <div
          data-front-card
          className={styles.frontCard}
          style={FRONT_START}
        >
          <CardSlot id="rabbit" size="large" width={FRONT.w} style={{ left: 0, top: 0 }} />
        </div>
      </motion.div>

      {/* 동그라미 4개 */}
      {SPOTS.map((s, i) => (
        <motion.div
          key={i}
          data-spot={i}
          className={styles.spot}
          style={{ left: s.from[0], top: s.from[1], zIndex: s.behind && (phase === 'opening' || phase === 'front') ? 0 : 2 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...POP, delay: 0.25 + i * 0.06 }}
        />
      ))}

      {/* click! 배지 — 살짝 숨 쉬듯 움직여 누르고 싶게 */}
      <motion.div
        data-hide-on-flip
        className={styles.badgeWrap}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ ...POP, delay: 0.5 }}
      >
        <Pressable className={styles.badge} aria-label="카드 뒤집기" pressedScale={0.92} onPress={flip} disabled={phase !== 'back'}>
          <motion.span
            className={styles.badgeInner}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <span className={styles.badgeShadow} />
            <span className={styles.badgeFace} />
            <span className={styles.badgeText}>click!</span>
          </motion.span>
        </Pressable>
      </motion.div>

      {/* 앞면이 나오면 아래에 Scroll */}
      {phase === 'front' && (
        <motion.div className={styles.scrollHint} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Pressable
            className={styles.scrollButton}
            feedback="opacity"
            aria-label="아래로"
            onPress={() => scroller.current?.scrollTo({ top: 750, behavior: 'smooth' })}
          >
            <span>Scroll</span>
            {/* 점 화살표(왼쪽을 보는 그림)를 아래로 — 회전은 motion style 로 줘야 위아래 움직임과 함께 유지된다 */}
            <motion.img
              src={chevronSvg}
              alt=""
              draggable={false}
              style={{ rotate: -90, x: -1.4 }}
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </Pressable>
        </motion.div>
      )}

      <Pressable
        className={styles.back}
        aria-label="뒤로"
        onPress={() => {
          // 마지막 질문으로 (답을 바꾸면 카드를 다시 만든다)
          usePrequestion.setState({ step: PRE_QUESTIONS.length - 1, dir: -1 })
          go('prequestion')
        }}
      >
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
    <StoryNews scrollRoot={scroller} onMakeSticker={() => go('sticker-making')} />
    </div>
    </div>
  )
}
