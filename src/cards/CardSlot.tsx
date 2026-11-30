import type { CSSProperties } from 'react'
import { cx } from '../lib/cx'
import { CARD_SIZE, CARDS, type CardId, type CardSize } from './cards'
import styles from './CardSlot.module.css'

export interface CardSlotProps {
  id: CardId
  /** small = 메인 로비 크기, large = 이야기 소개 등 큰 카드 */
  size?: CardSize
  /** 카드 흰 바탕의 너비 (design px). 생략하면 Figma 크기 그대로. 비율은 유지된다 */
  width?: number
  className?: string
  style?: CSSProperties
}

/**
 * 카드 한 장. 위치(left/top)는 카드 흰 바탕의 왼쪽 위 기준.
 * - Figma 에서 내보낸 SVG 가 있으면 그대로 보여 준다 (그림자·밖으로 튀어나온 장식 포함)
 * - 없으면 Figma 카드 구조를 흉내 낸 임시 카드
 */
export function CardSlot({ id, size = 'small', width, className, style }: CardSlotProps) {
  const card = CARDS[id]
  // 큰 카드 그림이 없으면 작은 카드 그림을 키워서 쓴다 (벡터라 깨지지 않음, 비율도 같음)
  const art = size === 'large' ? (card.artLarge ?? card.art) : card.art

  if (art) {
    const [cx0, cy0, cw, ch] = art.card
    const k = (width ?? cw) / cw
    return (
      <div className={cx(styles.slot, className)} style={{ width: cw * k, height: ch * k, ...style }} data-card={id}>
        <img
          className={styles.art}
          src={art.src}
          alt={card.title.replace('\n', ' ')}
          draggable={false}
          decoding="async"
          style={{ left: -cx0 * k, top: -cy0 * k, width: art.size[0] * k, height: art.size[1] * k }}
        />
      </div>
    )
  }

  const base = CARD_SIZE.small
  const w = width ?? (size === 'large' ? CARD_SIZE.large.width : base.width)
  const k = w / base.width
  return (
    <div
      className={cx(styles.slot, styles.placeholder, className)}
      style={{ width: w, height: base.height * k, ...style }}
      data-card={id}
    >
      <div className={styles.inner} style={{ transform: k === 1 ? undefined : `scale(${k})` }}>
        <div className={styles.picture}>
          <span className={styles.pictureLabel}>{card.tag} 카드 자리</span>
        </div>
        <p className={styles.title}>{card.title}</p>
        <span className={styles.tag} style={{ color: card.tagColor }}>
          {card.tag}
        </span>
      </div>
    </div>
  )
}
