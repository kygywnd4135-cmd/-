import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { MicButton } from './MicButton'
import { ANSWER_COLORS, PRE_QUESTIONS } from './prequestionData'
import { usePrequestion } from './prequestionStore'
import styles from './Prequestion.module.css'

/** 답을 누르고 다음 질문으로 넘어가기 전 잠깐 (눌린 것이 보이게) */
const ANSWER_DELAY_MS = 260
const TILT_SPRING = { type: 'spring', stiffness: 160, damping: 18 } as const
const SLIDE = { type: 'spring', stiffness: 320, damping: 32 } as const

/**
 * 사전질문 — 큰 화면. Figma "본체 - 사전질문1·2·3" (1500:11890 …).
 * 일기를 쓴 뒤 어떻게 되었는지 묻는다. 답(또는 마이크로 말하기·건너뛰기)을 고르면 다음 질문,
 * 세 번째까지 끝나면 사전질문 완료로. `<` 는 이전 질문 (첫 질문이면 오늘의 키워드로).
 */
export function PrequestionMain() {
  const go = useFlow((s) => s.go)
  const { step, dir, answer, prev } = usePrequestion()
  const shown = Math.min(step, PRE_QUESTIONS.length - 1)
  const q = PRE_QUESTIONS[shown]
  const [chosen, setChosen] = useState<number | null>(null)
  const [recording, setRecording] = useState(false)

  // 질문이 바뀌면 고른 표시·녹음 초기화
  useEffect(() => {
    setChosen(null)
    setRecording(false)
  }, [step])

  // 세 질문이 끝나면 다음 화면으로
  useEffect(() => {
    if (step >= PRE_QUESTIONS.length) go('prequestion-done')
  }, [step, go])

  const submit = (value: string | null) => {
    window.setTimeout(() => answer(value), ANSWER_DELAY_MS)
  }

  return (
    <div className={styles.screen} style={{ background: '#e2e2e2' }}>
      <GridBackground offsetX={19.56} offsetY={40.85} background="transparent" lineColor="#e6e6e6" />

      {/* 뒤에 겹친 두 장 — 질문마다 기울기가 바뀐다 */}
      <motion.div className={styles.card} style={{ background: '#ebebeb' }} initial={false} animate={{ rotate: q.backTilt[0] }} transition={TILT_SPRING} />
      <motion.div className={styles.card} style={{ background: '#d2d2d2' }} initial={false} animate={{ rotate: q.backTilt[1] }} transition={TILT_SPRING} />

      {/* 질문 카드 */}
      <div className={styles.card} style={{ background: '#fff' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={shown}
            className={styles.cardBody}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d * 60, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -60, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={SLIDE}
          >
            <p className={styles.question}>{q.question}</p>
            {q.answers.map((a, i) => (
              <Pressable
                key={a}
                className={styles.answer}
                style={{ top: 268 - 84 + i * 84, background: ANSWER_COLORS[i] }}
                data-chosen={chosen === i || undefined}
                data-dim={(chosen !== null && chosen !== i) || undefined}
                pressedScale={0.97}
                disabled={chosen !== null}
                onPress={() => {
                  setChosen(i)
                  submit(a)
                }}
              >
                {a}
              </Pressable>
            ))}
            <div className={styles.micSlot}>
              <MicButton
                recording={recording}
                onPress={() => {
                  if (chosen !== null) return
                  if (!recording) setRecording(true)
                  else {
                    // 말로 답하기 — 지금은 녹음·인식 없이 답한 것으로 (AI 연결 전 프로토타입)
                    setChosen(-1)
                    submit('voice')
                  }
                }}
              />
            </div>
            <Pressable className={styles.skip} feedback="opacity" disabled={chosen !== null} onPress={() => submit(null)}>
              건너뛰기
            </Pressable>
          </motion.div>
        </AnimatePresence>
      </div>

      <Pressable className={styles.back} aria-label="뒤로" onPress={() => (step === 0 ? go('keywords') : prev())}>
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
  )
}
