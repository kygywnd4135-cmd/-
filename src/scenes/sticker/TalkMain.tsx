import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { useTalk } from './talkStore'
import { useSpeech } from './useSpeech'
import styles from './Talk.module.css'

/**
 * 주인공에게 말 걸기 — 큰 화면. Figma "본체 - 이야기 뉴스1" (1500:13948).
 * 작은 화면의 이야기 4컷을 보며, 마이크를 누르고 주인공(토끼)에게 하고 싶은 말을 한다.
 * 말한 내용이 초록 글씨로 받아 적히고, 그 말에 따라 최종 스티커 모양이 달라진다 (다음 단계).
 * - 마이크 한 번: 듣기 시작 (파형이 움직이고 원이 숨 쉼) / 한 번 더: 끝 → 스티커 만드는 중
 */

/** 양옆 파형 막대 (Figma: x, y, 높이 — 폭 3, #18de50) */
const BARS: [number, number, number][] = [
  [206.5, 511, 72], [631.5, 509, 72], [219.5, 519, 56], [644.5, 517, 56],
  [184, 526, 42], [609, 524, 42], [197, 531, 32], [622, 529, 32], [160, 526, 42], [585, 526, 42], [173, 531, 32], [598, 531, 32],
  [136, 538, 18], [561, 538, 18], [149, 540, 14], [574, 540, 14], [112, 526, 42], [537, 526, 42], [125, 531, 32], [550, 531, 32],
  [88, 538, 18], [513, 538, 18], [101, 540, 14], [526, 540, 14], [64, 538, 18], [489, 538, 18], [77, 540, 14], [502, 540, 14],
  [40, 511, 72], [465, 511, 72], [53, 519, 56], [478, 519, 56], [16, 532, 30], [441, 532, 30], [29, 535, 24], [454, 535, 24],
  [-8, 530, 30], [417, 532, 30], [5, 535, 24], [430, 535, 24],
]

export function TalkMain() {
  const go = useFlow((s) => s.go)
  const back = useFlow((s) => s.back)
  const setMessage = useTalk((s) => s.setMessage)
  const speech = useSpeech()
  const [done, setDone] = useState(false)

  const onMic = () => {
    if (done) return
    if (!speech.listening) {
      speech.start()
      return
    }
    const said = speech.stop()
    setMessage(said)
    setDone(true)
    window.setTimeout(() => go('sticker-loading'), 700)
  }

  const live = speech.listening

  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />

      {/* 두려움에 떨었지만 멋지게 해낸 토끼 에게 / 어떤 이야기 를 해주고 싶나요? */}
      <div className={styles.line1}>
        <span className={styles.nameMark}>두려움에 떨었지만 멋지게 해낸 토끼</span>
        <span className={styles.plain}>에게</span>
      </div>
      <div className={styles.line2}>
        <span className={styles.storyMark}>어떤 이야기</span>
        <span className={styles.plain}>를 해주고 싶나요?</span>
      </div>
      <p className={styles.sub}>해주신 이야기에 따라 최종 스티커 모양이 달라져요</p>

      {/* 받아 적은 말 */}
      <AnimatePresence mode="wait" initial={false}>
        {speech.text ? (
          <motion.p key="said" className={styles.said} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {speech.text}
          </motion.p>
        ) : (
          <motion.p key="hint" className={styles.hint} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {live ? '듣고 있어요…' : '마이크를 누르고 토끼에게 말해 보세요'}
          </motion.p>
        )}
      </AnimatePresence>

      {/* 파형 */}
      <svg className={styles.wave} width="639" height="750" viewBox="0 0 639 750" aria-hidden>
        {BARS.map(([x, y, h], i) => (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width={3}
            height={h}
            rx={1.5}
            fill="#18de50"
            style={{ originY: '50%', transformBox: 'fill-box' }}
            initial={false}
            animate={live ? { scaleY: [1, 0.3 + ((i * 7) % 10) / 14, 1], opacity: 1 } : { scaleY: 0.35, opacity: 0.45 }}
            transition={live ? { duration: 0.55 + ((i * 13) % 7) / 12, repeat: Infinity, ease: 'easeInOut', delay: (i % 6) * 0.05 } : { duration: 0.3 }}
          />
        ))}
      </svg>

      {/* 마이크: 연한 원 179 + 초록 원 109 */}
      <motion.div
        className={styles.halo}
        animate={live ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={live ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
      />
      <Pressable className={styles.mic} aria-label={live ? '다 말했어요' : '말하기'} pressedScale={0.92} onPress={onMic}>
        <svg width="48" height="72" viewBox="0 0 48 72" aria-hidden>
          {/* Figma 1500:14273: 몸통 32×51, U자 받침(두께 5), 기둥 5×14 — #00925a */}
          <rect x="8" y="0" width="32" height="51" rx="16" fill="#00925a" />
          <path d="M2.5 34 A21.5 21.5 0 0 0 45.5 34" fill="none" stroke="#00925a" strokeWidth="5" />
          <rect x="22" y="58" width="5" height="14" fill="#00925a" />
        </svg>
      </Pressable>

      <Pressable className={styles.back} aria-label="뒤로" onPress={back}>
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
  )
}
