import { motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { PRE_QUESTIONS } from './prequestionData'
import { usePrequestion } from './prequestionStore'
import styles from './Prequestion.module.css'

const STEP_X = [63, 266, 469]
const SPRING = { type: 'spring', stiffness: 380, damping: 30 } as const

/**
 * 사전질문 — 작은 화면. Figma "모듈 - 사전질문1·2·3" (1500:6993 …).
 * 지금 몇 번째 질문인지 1 · 2 · 3 동그라미로 (지금 것만 검정).
 */
export function PrequestionSmall() {
  const step = usePrequestion((s) => s.step)
  return (
    <div className={styles.screen} style={{ background: '#f8f6f7' }}>
      <GridBackground offsetX={19.56} offsetY={40.85} />
      {PRE_QUESTIONS.map((_, i) => {
        const on = i === Math.min(step, PRE_QUESTIONS.length - 1)
        return (
          <motion.div
            key={i}
            className={styles.step}
            style={{ left: STEP_X[i] }}
            initial={false}
            animate={{ backgroundColor: on ? '#000000' : '#efedee', color: on ? '#ffffff' : '#aeacad' }}
            transition={SPRING}
          >
            {i + 1}
          </motion.div>
        )
      })}
    </div>
  )
}
