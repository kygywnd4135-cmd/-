import { motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import story1 from '../story/assets/story-1.webp'
import story2 from '../story/assets/story-2.webp'
import story3 from '../story/assets/story-3.webp'
import story4 from '../story/assets/story-4.webp'
import styles from './Talk.module.css'

/** 이야기 4컷 썸네일 131.88×154.53, 모서리 19.64 — Figma 1500:8890 (중심, 기울기) */
const THUMBS = [
  { src: story1, cx: 100.82, rotate: 9.6 },
  { src: story2, cx: 249.82, rotate: -4.06 },
  { src: story3, cx: 394.63, rotate: 6.1 },
  { src: story4, cx: 538.56, rotate: -3.38 },
]

/**
 * 주인공에게 말 걸기 — 작은 화면. 오늘의 이야기 4컷을 나란히 보여 준다 (보면서 말하도록).
 */
export function TalkSmall() {
  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} />
      {THUMBS.map((t, i) => (
        <motion.img
          key={i}
          className={styles.thumb}
          src={t.src}
          alt=""
          draggable={false}
          style={{ left: t.cx - 131.88 / 2, top: 128.2 - 154.53 / 2 }}
          initial={{ opacity: 0, y: 40, rotate: t.rotate * 2.5, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, rotate: t.rotate, scale: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 20, delay: 0.08 * i }}
        />
      ))}
    </div>
  )
}
