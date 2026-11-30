import type { RefObject } from 'react'
import { motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { Pressable } from '../../touch/Pressable'
import story1 from './assets/story-1.webp'
import story2 from './assets/story-2.webp'
import story3 from './assets/story-3.webp'
import story4 from './assets/story-4.webp'
import styles from './StoryNews.module.css'

/**
 * 이야기 뉴스 — 카드 앞면 아래로 스크롤하면 나오는 오늘의 이야기 4컷. Figma "본체 - 이야기 뉴스1" (1500:16095, 639×1558).
 * 폴라로이드 카드: 그림 + 번호 + 한 줄 이야기. 화면에 들어올 때 살짝 날아와 제자리에 놓인다.
 * 맨 아래 "스티커 만들러 가기".
 */
export const STORY_HEIGHT = 1558

interface Polaroid {
  n: number
  /** 카드 크기·중심·기울기 (design px, CSS 각도) */
  w: number
  h: number
  cx: number
  cy: number
  rotate: number
  /** 그림 칸 (카드 안 좌표) */
  img: { x: number; y: number; w: number; h: number }
  src: string
  /** 그림이 칸보다 크게 놓인 경우 (1번: Figma 마스크) — 칸 안 좌표·크기 */
  imgInner?: { x: number; y: number; w: number; h: number }
  badgeY: number
  textY: number
  /** 줄바꿈은 Figma 그대로 (\n) */
  text: string
}

const POLAROIDS: Polaroid[] = [
  {
    n: 1,
    w: 248.78,
    h: 379.76,
    cx: 241.45,
    cy: 212.1,
    rotate: -2,
    img: { x: 10.3, y: 10, w: 228.48, h: 267.71 },
    imgInner: { x: -26, y: -4.92, w: 280.26, h: 280.26 },
    src: story1,
    badgeY: 289.71,
    textY: 329.76,
    text: '발표 날 아침, 토끼는 눈 뜨자마자\n차가워진 앞발을 붙잡고 오들오들 떨었어요.',
  },
  {
    n: 2,
    w: 248.78,
    h: 395.08,
    cx: 452.84,
    cy: 537.16,
    rotate: 5.84,
    img: { x: 9.73, y: 10, w: 228.78, h: 268.02 },
    src: story2,
    badgeY: 290.02,
    textY: 330.08,
    text: '대본을 몇 번이나 읽었지만,\n첫 마디 다음이 떠오르지 않아 모르는 질문이 들어올까 봐 두려웠죠.',
  },
  {
    n: 3,
    w: 259,
    h: 392.1,
    cx: 222.19,
    cy: 839.16,
    rotate: -0.5,
    img: { x: 10.12, y: 10, w: 239, h: 280.04 },
    src: story3,
    badgeY: 302.05,
    textY: 342.1,
    text: '하지만, 토끼는 한 문장이 끝날 때마다 숨을 고르며\n떨리는 마음을 가다듬고 말을 이어나갔어요.',
  },
  {
    n: 4,
    w: 242,
    h: 372.17,
    cx: 402.16,
    cy: 1197.66,
    rotate: 2.23,
    img: { x: 9.85, y: 10, w: 222, h: 260.12 },
    src: story4,
    badgeY: 282.12,
    textY: 322.17,
    text: '목소리는 조금 떨렸지만, 토끼는 도망가지 않고\n오늘 발표를 끝까지 멋지게 해냈어요.',
  },
]

export function StoryNews({ scrollRoot, onMakeSticker }: { scrollRoot: RefObject<HTMLElement | null>; onMakeSticker: () => void }) {
  return (
    <section className={styles.section}>
      <GridBackground offsetX={19.56} offsetY={31.16} lineColor="#e6e6e6" />

      {POLAROIDS.map((p, i) => (
        <motion.figure
          key={p.n}
          className={styles.card}
          // Figma 레이어: 앞 번호 카드가 위 (2번이 3번을 덮음)
          style={{ left: p.cx - p.w / 2, top: p.cy - p.h / 2, width: p.w, height: p.h, zIndex: POLAROIDS.length - i }}
          // 화면에 들어오면 옆에서 살짝 날아와 툭 놓인다
          initial={{ opacity: 0, y: 70, x: i % 2 ? 40 : -40, rotate: p.rotate + (i % 2 ? 9 : -9), scale: 0.92 }}
          whileInView={{ opacity: 1, y: 0, x: 0, rotate: p.rotate, scale: 1 }}
          viewport={{ root: scrollRoot, once: true, amount: 0.25 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        >
          <div className={styles.image} style={{ left: p.img.x, top: p.img.y, width: p.img.w, height: p.img.h }}>
            <img
              src={p.src}
              alt=""
              draggable={false}
              style={
                p.imgInner
                  ? { left: p.imgInner.x, top: p.imgInner.y, width: p.imgInner.w, height: p.imgInner.h }
                  : { inset: 0, width: '100%', height: '100%', objectFit: 'cover' }
              }
            />
          </div>
          <span className={styles.badge} style={{ top: p.badgeY }}>
            {p.n}
          </span>
          <figcaption className={styles.caption} style={{ top: p.textY, width: p.w - 20 }}>
            {p.text}
          </figcaption>
        </motion.figure>
      ))}

      <Pressable className={styles.cta} onPress={onMakeSticker}>
        스티커 만들러 가기
      </Pressable>
    </section>
  )
}
