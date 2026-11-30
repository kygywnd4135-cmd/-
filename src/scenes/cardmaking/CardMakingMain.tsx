import { useEffect, useState } from 'react'
import { animate, useMotionValueEvent } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { PRE_QUESTIONS } from '../prequestion/prequestionData'
import { usePrequestion } from '../prequestion/prequestionStore'
import { CARD_MAKING, cardDocked, cardProgress, cardReveal } from './cardProgress'
import { CARD_DOTS, DotField } from './DotField'
import styles from './CardMaking.module.css'

/**
 * 카드 만들기 — 큰 화면. Figma "본체 - 사전질문 완료2" (1500:16454).
 * 키워드와 사전질문 답으로 '오늘의 나' 카드를 만드는 중 — 점 카드가 빛나며 0% → 100%,
 * 다 되면 카드 뒤집기 화면으로. (지금은 정해진 시간만큼 채우는 연출 — 실제 생성은 AI 연결 뒤)
 */
export function CardMakingMain() {
  const go = useFlow((s) => s.go)
  const [percent, setPercent] = useState(0)

  useMotionValueEvent(cardProgress, 'change', (p) => setPercent(Math.round(p * 100)))

  useEffect(() => {
    cardReveal.set(0)
    cardDocked.set(0)
    // 개발용: 주소에 ?progress=0.4 를 붙이면 그 진행률에 멈춰 둔다 (Figma 40% 화면과 비교할 때)
    const pinned = import.meta.env.DEV ? new URLSearchParams(location.search).get('progress') : null
    if (pinned !== null) {
      cardProgress.set(Math.min(1, Math.max(0, Number(pinned) || 0)))
      return
    }
    cardProgress.set(0)
    let timer = 0
    const controls = animate(cardProgress, 1, {
      duration: CARD_MAKING.duration,
      ease: [0.45, 0.05, 0.4, 1],
      onComplete: () => {
        timer = window.setTimeout(() => go('prequestion-done-2'), CARD_MAKING.holdMs)
      },
    })
    return () => {
      controls.stop()
      window.clearTimeout(timer)
    }
  }, [go])

  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />

      <h1 className={styles.title}>카드를 만드는 중이에요...</h1>

      <div className={styles.card}>
        <DotField progress={cardProgress} config={CARD_DOTS} className={styles.dots} />
      </div>
      <div className={styles.percent}>{percent}%</div>

      <Pressable
        className={styles.back}
        aria-label="뒤로"
        onPress={() => {
          // 마지막 질문으로 돌아가기
          usePrequestion.setState({ step: PRE_QUESTIONS.length - 1, dir: -1 })
          go('prequestion')
        }}
      >
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
  )
}
