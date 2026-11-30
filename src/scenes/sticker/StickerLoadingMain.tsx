import { useEffect, useState } from 'react'
import { animate, motionValue, useMotionValueEvent } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import { DotField, type DotFieldConfig } from '../cardmaking/DotField'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import styles from './StickerLoading.module.css'

/** 스티커 만들기 진행률 0 → 1 */
const stickerProgress = motionValue(0)

export const STICKER_MAKING = {
  /** 0% → 100% (초) */
  duration: 5,
  /** 100% 뒤 결과 화면까지 (ms) */
  holdMs: 700,
}

/** Figma 1500:14646 (20%) — 정사각에 가까운 카드 368.5×362.4 안 28 × 28 점 */
const STICKER_DOTS: DotFieldConfig = {
  w: 368.5,
  h: 362.4,
  cols: 28,
  rows: 28,
  x0: 15.9,
  y0: 15.9,
  refProgress: 0.2,
  blobs: [
    { x: 102.2, y: 102.2 },
    { x: 274.9, y: 274.9 },
  ],
  sigma: 44.5,
}

/**
 * 스티커 만드는 중 — 큰 화면. Figma "본체 - 스티커+이미지 추가!" (1500:14646).
 * 주인공에게 해 준 말과 오늘의 이야기로 스티커를 만드는 중 — 점 카드가 빛나며 0% → 100%, 다 되면 결과 화면으로.
 * (지금은 정해진 시간만큼 채우는 연출 — 실제 생성은 AI 연결 뒤). 작은 화면은 이야기 4컷 그대로.
 */
export function StickerLoadingMain() {
  const go = useFlow((s) => s.go)
  const back = useFlow((s) => s.back)
  const [percent, setPercent] = useState(0)

  useMotionValueEvent(stickerProgress, 'change', (p) => setPercent(Math.round(p * 100)))

  useEffect(() => {
    // 개발용: 주소에 ?progress=0.2 를 붙이면 그 진행률에 멈춰 둔다 (Figma 20% 화면과 비교할 때)
    const pinned = import.meta.env.DEV ? new URLSearchParams(location.search).get('progress') : null
    if (pinned !== null) {
      stickerProgress.set(Math.min(1, Math.max(0, Number(pinned) || 0)))
      return
    }
    stickerProgress.set(0)
    let timer = 0
    const controls = animate(stickerProgress, 1, {
      duration: STICKER_MAKING.duration,
      ease: [0.45, 0.05, 0.4, 1],
      onComplete: () => {
        timer = window.setTimeout(() => go('sticker-result'), STICKER_MAKING.holdMs)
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
      <h1 className={styles.title}>스티커를 만들고 있어요...</h1>
      <div className={styles.card}>
        <DotField progress={stickerProgress} config={STICKER_DOTS} className={styles.dots} />
      </div>
      <div className={styles.percent}>{percent}%</div>
      <Pressable className={styles.back} aria-label="뒤로" onPress={back}>
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
  )
}
