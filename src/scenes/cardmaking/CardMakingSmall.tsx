import { motion, useTransform, type MotionValue } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { answerSummaries } from '../prequestion/prequestionData'
import { usePrequestion } from '../prequestion/prequestionStore'
import rabbitOrb from './assets/rabbit-orb.png'
import { StoryCardSmall } from '../story/StoryCardSmall'
import { cardDocked, cardProgress, cardReveal } from './cardProgress'
import styles from './CardMaking.module.css'

/**
 * 카드 만들기 — 작은 화면. Figma "모듈 - 사전질문 완료" (1500:8561).
 * 구조도: 오늘의 키워드 4종 → 한 점으로 모이고 → 내가 고른 답 요약 3줄 → 별 카드로 모인다.
 * 큰 화면 진행률에 맞춰 왼쪽부터 차례로 그려진다.
 */
const KEYWORDS = [
  { label: '미래상황 걱정', color: '#25e55b' },
  { label: '신체적반응', color: '#fdb992' },
  { label: '희망적사고', color: '#e4bffd' },
  { label: '자기의심', color: '#b9cefd' },
]
const KEYWORD_X = 114.15
const KEYWORD_TOP = [73, 105.4, 137.7, 170]
const KEYWORD_DOT_Y = [87.5, 119.5, 151.5, 183.5]
const LEFT_CURVES = [
  [184.9, 88, 246.9, 142],
  [183.9, 120, 245.9, 143],
  [184.9, 152, 245.9, 144],
  [184.9, 183, 245.9, 144],
] as const
const ANSWER_X = 331.05
const ANSWER_TOP = [90.4, 122.7, 155]
const ANSWER_DOT_Y = [104.5, 137.5, 169.5]
const RIGHT_CURVES = [
  [414.9, 105, 519.9, 141],
  [414.9, 138, 519.9, 143],
  [414.9, 170, 519.9, 145],
] as const
const NODE = { x: 251.4, y: 142.5, r: 6.5 }
const ORB = { x: 548.9, y: 142, r: 31 }
const STAR = { x: 549.1, y: 142.2, r: 18.2, inner: 0.382, rotate: 19.2 }
/** 카드가 뒤집히면 별 대신 토끼 얼굴 — Figma 1500:7894: 초록 원 #25e55b 위 42×56 (원 왼쪽 위에서 10.1, 3) */
const FACE = { x: ORB.x - ORB.r + 10.1, y: ORB.y - ORB.r + 3, w: 42, h: 56 }
const GRAY = '#bebebe'

/** Figma 곡선 모양 그대로: 시작에서 가로로 나가 1/3, 끝으로 0.626 지점에서 가로로 들어간다 */
const curve = (x0: number, y0: number, x1: number, y1: number) => {
  const w = x1 - x0
  return `M${x0} ${y0} C${x0 + w * 0.333} ${y0} ${x0 + w * 0.626} ${y1} ${x1} ${y1}`
}

const starPath = () => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? STAR.r : STAR.r * STAR.inner
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`)
  }
  return `M${pts.join(' L')} Z`
}

/** 진행률 [a, b] 구간에서 0 → 1 */
function useStage01(a: number, b: number): MotionValue<number> {
  return useTransform(cardProgress, [a, b], [0, 1], { clamp: true })
}

export function CardMakingSmall() {
  const answers = usePrequestion((s) => s.answers)
  const summaries = answerSummaries(answers)

  const keywordsIn = useStage01(0, 0.06)
  const leftLines = useStage01(0.04, 0.3)
  const nodeIn = useStage01(0.26, 0.34)
  const answersIn = useStage01(0.32, 0.48)
  const rightLines = useStage01(0.46, 0.78)
  const orbIn = useStage01(0.74, 0.86)
  const starOut = useTransform(cardReveal, [0, 0.4], [1, 0])
  const faceIn = useTransform(cardReveal, [0.3, 1], [0, 1])
  // Figma 앞면 단계(1500:7894)에서는 구조도 전체가 오른쪽 3 · 위 16 만큼 옮겨져 있다
  const shiftX = useTransform(cardReveal, [0, 1], [0, 3])
  const shiftY = useTransform(cardReveal, [0, 1], [0, -16])
  // 큰 화면에서 이야기로 스크롤하면: 구조도는 위로 빠지고, 오늘의 나 가로 카드가 아래에서 올라온다
  const diagramOut = useTransform(cardDocked, [0, 1], [0, -252])
  const diagramFade = useTransform(cardDocked, [0, 0.7], [1, 0])
  const cardIn = useTransform(cardDocked, [0, 1], [252, 0])

  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} />

      <motion.div className={styles.diagramWrap} style={{ y: diagramOut, opacity: diagramFade }}>
      <motion.div className={styles.diagramWrap} style={{ x: shiftX, y: shiftY }}>
      <svg className={styles.diagram} width="639" height="252" viewBox="0 0 639 252" aria-hidden>
        <defs>
          {LEFT_CURVES.map(([x0, , x1], i) => (
            <linearGradient key={`lg${i}`} id={`cm-l${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1="0" x2={x0} y2="0">
              <stop offset="0" stopColor={GRAY} />
              <stop offset="0.58" stopColor={KEYWORDS[i].color} />
            </linearGradient>
          ))}
          {RIGHT_CURVES.map(([x0, , x1], i) => (
            <linearGradient key={`rg${i}`} id={`cm-r${i}`} gradientUnits="userSpaceOnUse" x1={x1} y1="0" x2={x0} y2="0">
              <stop offset="0" stopColor={GRAY} />
              <stop offset="0.58" stopColor={summaries[i].color} />
            </linearGradient>
          ))}
          <linearGradient id="cm-node" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#25e55b" />
            <stop offset="0.33" stopColor="#fdb992" />
            <stop offset="0.66" stopColor="#e4bffd" />
            <stop offset="1" stopColor="#b9cefd" />
          </linearGradient>
          <linearGradient id="cm-orb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#25e55b" />
            <stop offset="0.63" stopColor="#fdb992" />
            <stop offset="0.68" stopColor="#e4bffd" />
            <stop offset="0.84" stopColor="#b9cefd" />
            <stop offset="1" stopColor="#ff97ca" />
          </linearGradient>
        </defs>

        {LEFT_CURVES.map(([x0, y0, x1, y1], i) => (
          <motion.path key={`l${i}`} d={curve(x0, y0, x1, y1)} fill="none" stroke={`url(#cm-l${i})`} strokeWidth="1" style={{ pathLength: leftLines }} />
        ))}
        {RIGHT_CURVES.map(([x0, y0, x1, y1], i) => (
          <motion.path key={`r${i}`} d={curve(x0, y0, x1, y1)} fill="none" stroke={`url(#cm-r${i})`} strokeWidth="1" style={{ pathLength: rightLines }} />
        ))}

        <motion.g style={{ opacity: keywordsIn }}>
          {KEYWORDS.map((k, i) => (
            <circle key={k.label} cx={182.4} cy={KEYWORD_DOT_Y[i]} r={3.5} fill={k.color} />
          ))}
        </motion.g>
        <motion.circle cx={NODE.x} cy={NODE.y} r={NODE.r} fill="url(#cm-node)" style={{ scale: nodeIn, originX: '50%', originY: '50%', transformBox: 'fill-box' }} />
        <motion.g style={{ opacity: answersIn }}>
          {summaries.map((s, i) => (
            <circle key={i} cx={412.4} cy={ANSWER_DOT_Y[i]} r={3.5} fill={s.color} />
          ))}
        </motion.g>
        {/* 별 카드 — 가운데 점처럼 제자리에서 톡 커진다 (fill-box 기준 가운데) */}
        <motion.g style={{ scale: orbIn, originX: '50%', originY: '50%', transformBox: 'fill-box' }}>
          <circle cx={ORB.x} cy={ORB.y} r={ORB.r} fill="url(#cm-orb)" />
          {/* 뒤집히면 무지개 원이 초록으로 */}
          <motion.circle cx={ORB.x} cy={ORB.y} r={ORB.r} fill="#25e55b" style={{ opacity: faceIn }} />
          <motion.path
            style={{ opacity: starOut }}
            d={starPath()}
            transform={`translate(${STAR.x} ${STAR.y}) rotate(${STAR.rotate})`}
            fill="#fff"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <motion.image
            href={rabbitOrb}
            x={FACE.x}
            y={FACE.y}
            width={FACE.w}
            height={FACE.h}
            style={{ opacity: faceIn, scale: faceIn, originX: '50%', originY: '50%', transformBox: 'fill-box' }}
          />
        </motion.g>
      </svg>

      {KEYWORDS.map((k, i) => (
        <motion.span key={k.label} className={styles.pill} style={{ left: KEYWORD_X, top: KEYWORD_TOP[i], opacity: keywordsIn }}>
          {k.label}
        </motion.span>
      ))}
      {summaries.map((s, i) => (
        <motion.span key={i} className={styles.pill} style={{ left: ANSWER_X, top: ANSWER_TOP[i], opacity: answersIn }}>
          {s.text}
        </motion.span>
      ))}
      </motion.div>
      </motion.div>

      <motion.div className={styles.diagramWrap} style={{ y: cardIn }}>
        <StoryCardSmall />
      </motion.div>
    </div>
  )
}
