import { motion } from 'motion/react'
import { Pressable } from '../../touch/Pressable'
import styles from './Prequestion.module.css'

/** 녹음 중 파형 막대 (Figma 1500:17415: x, y, 높이 — 폭 3, 둥근 끝) */
const BARS: [number, number, number][] = [
  [43, 26, 16], [51, 23, 23], [59, 26, 16], [67, 10, 48], [75, 15, 39], [83, 28, 13], [91, 29, 10], [99, 28, 13],
  [107, 29, 10], [115, 20, 29], [123, 23, 23], [131, 28, 13], [139, 29, 10], [147, 20, 29], [155, 23, 23], [163, 20, 29],
  [171, 23, 23], [179, 10, 48], [187, 15, 39], [195, 23, 23], [203, 26, 16], [211, 23, 23], [219, 26, 16], [227, 10, 48],
  [235, 15, 39], [243, 28, 13], [251, 29, 10], [259, 28, 13], [267, 29, 10], [275, 20, 29], [283, 23, 23], [291, 28, 13],
  [299, 29, 10], [307, 20, 29], [315, 23, 23], [323, 20, 29], [331, 23, 23], [339, 10, 48], [347, 15, 39],
]

/**
 * 말로 답하기 버튼 (Figma 컴포넌트 1500:17406).
 * 회색 + 마이크 → 누르면 검정 + 파형(녹음 중) → 다시 누르면 답한 것으로.
 */
export function MicButton({ recording, onPress }: { recording: boolean; onPress: () => void }) {
  return (
    <Pressable
      className={styles.mic}
      data-recording={recording || undefined}
      aria-label={recording ? '녹음 끝내기' : '말로 답하기'}
      pressedScale={0.97}
      onPress={onPress}
    >
      {recording ? (
        <svg className={styles.wave} width="392" height="68.55" viewBox="0 0 392 68.55" aria-hidden>
          {BARS.map(([x, y, h], i) => (
            <motion.rect
              key={i}
              x={x}
              y={y}
              width={3}
              height={h}
              rx={1.5}
              fill="#fff"
              style={{ originY: '50%', transformBox: 'fill-box' }}
              animate={{ scaleY: [1, 0.35 + ((i * 37) % 10) / 15, 1] }}
              transition={{ duration: 0.7 + ((i * 13) % 7) / 10, repeat: Infinity, ease: 'easeInOut', delay: (i % 5) * 0.06 }}
            />
          ))}
        </svg>
      ) : (
        <svg className={styles.micIcon} width="28.7" height="39.3" viewBox="0 0 28.7 39.3" aria-hidden>
          {/* Figma: 몸통 19.1×27.8, U자 받침 28.7×14.5 (두께 3), 기둥 3×7.6 */}
          <rect x="4.8" y="0" width="19.1" height="27.8" rx="9.55" fill="#fff" />
          <path d="M1.5 18.6 A12.85 12.85 0 0 0 27.2 18.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <rect x="13.1" y="31.7" width="3" height="7.6" rx="1.5" fill="#fff" />
        </svg>
      )}
    </Pressable>
  )
}
