import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'
import { CardSlot } from '../../cards/CardSlot'
import { CARD_SIZE } from '../../cards/cards'
import { GridBackground } from '../../components/GridBackground'
import { cx } from '../../lib/cx'
import { StickerCrop, StickerImage } from '../../stickers'
import { Pressable } from '../../touch/Pressable'
import { usePress } from '../../touch/usePress'
import checkSvg from './assets/check.svg'
import chevronSvg from './assets/chevron-down.svg'
import { BalloonInput } from './BalloonInput'
import { BALLOON_COLORS, madeShelfSticker, SHELF_CARDS, SHELF_START_SCROLL, SHELF_STICKERS, type ShelfSticker } from './lobbyData'
import { LOBBY_MOTION as M } from './lobbyMotion'
import { useLobby, type LobbyMode, isBalloonReady } from './lobbyStore'
import { ModeToggle } from './ModeToggle'
import styles from './LobbySmall.module.css'

const TITLE: Record<LobbyMode, string> = { sticker: 'Sticker', card: 'Card', balloon: 'Balloon' }

/** 나타날 때: 이전 보기가 사라지는 중에 겹쳐서 시작 */
const fadeIn = { opacity: 1, transition: { ...M.fade, delay: M.enterDelay } }
const fadeOut = { opacity: 0, transition: M.fade }

/**
 * 메인 로비 — 작은 화면.
 * 오른쪽 위 토글로 Sticker(모은 스티커) / Card(이야기 카드) / Balloon(풍선 글씨) 보기를 바꾼다.
 * 보기가 바뀔 때 각 항목이 따로 움직인다 (lobbyMotion.ts).
 */
export function LobbySmall() {
  const mode = useLobby((s) => s.mode)

  return (
    <div className={styles.fill}>
      <GridBackground offsetX={19.56} offsetY={40.85} />

      {/* 보기마다 한 겹. 사라지는 겹은 안의 항목들이 다 움직인 뒤에 빠진다 */}
      <AnimatePresence initial={false}>
        <motion.div key={mode} className={styles.fill} exit={{ pointerEvents: 'none' }} transition={{ duration: 0 }}>
          <motion.h1 className={styles.title} initial={{ opacity: 0 }} animate={fadeIn} exit={fadeOut}>
            {TITLE[mode]}
          </motion.h1>
          {/* Figma 레이어 순서: Card 는 카드 위에 흐림 띠, Balloon 은 흐림 띠 위에 풍선·팔레트 */}
          {mode === 'sticker' && <StickerShelf />}
          {mode === 'card' && (
            <>
              <CardShelf />
              <FadeBand />
            </>
          )}
          {mode === 'balloon' && (
            <>
              <FadeBand />
              <BalloonPanel />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <img className={styles.chevron} src={chevronSvg} alt="" draggable={false} />
      <ModeToggle className={styles.toggle} />
    </div>
  )
}

/** 스티커 칸들의 x 위치 (목록 안 기준) — 화면에 처음 보이는 칸부터 차례로 움직이게 할 때 사용 */
function stickerX(items: ShelfSticker[]) {
  return items.reduce<number[]>((xs, _s, i) => {
    xs.push(i === 0 ? 0 : xs[i - 1] + items[i - 1].width + 12)
    return xs
  }, [])
}

function firstVisibleSticker(items: ShelfSticker[], scrollLeft: number) {
  const xs = stickerX(items)
  const i = xs.findIndex((x, k) => x + items[k].width > scrollLeft)
  return Math.max(0, i)
}

/** Sticker — 날짜별로 모은 스티커 가로 목록. 누르면 고르기 (고른 것은 커지고 나머지는 흐려짐) */
function StickerShelf() {
  const ref = useRef<HTMLDivElement>(null)
  const [firstVisible, setFirstVisible] = useState(0)
  const selected = useLobby((s) => s.selected)
  const toggleSelect = useLobby((s) => s.toggleSelect)
  const made = useLobby((s) => s.madeStickers)
  // 오늘 만든 스티커는 날짜 순서대로 맨 뒤에
  const items = [...SHELF_STICKERS, ...made.map(madeShelfSticker)]
  /** 방금 만든 스티커 칸 — 들어올 때 거기로 스크롤하고 톡 튀어나온다 */
  const [fresh] = useState(() => {
    const id = useLobby.getState().justMade
    return id ? items.findIndex((s, i) => i >= SHELF_STICKERS.length && s.stickerId === id) : -1
  })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.scrollLeft = SHELF_START_SCROLL
    if (fresh < 0) return
    useLobby.getState().consumeJustMade()
    // 다른 칸들이 나타난 뒤 만든 스티커 칸까지 부드럽게 넘겨 준다
    const t = window.setTimeout(() => {
      const x = stickerX(items)[fresh]
      el.scrollTo({ left: Math.max(0, x + items[fresh].width - el.clientWidth + 40), behavior: 'smooth' })
    }, 450)
    return () => window.clearTimeout(t)
    // 처음 그릴 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onScroll = () => {
    const i = firstVisibleSticker(items, ref.current?.scrollLeft ?? 0)
    if (i !== firstVisible) setFirstVisible(i)
  }

  return (
    <div ref={ref} className={cx('scroll-x', styles.shelf)} onScroll={onScroll}>
      <div className={styles.stickerRow}>
        {items.map((s, i) => {
          // 화면 왼쪽에 보이는 칸부터 차례로
          const order = Math.max(0, i - firstVisible)
          const delayIn = M.enterDelay + order * M.sticker.stagger
          const delayOut = order * M.sticker.stagger
          const isSel = selected?.kind === 'sticker' && selected.index === i
          const dim = selected?.kind === 'sticker' && !isSel
          return (
            <SelectableItem
              key={i}
              className={styles.stickerItem}
              style={{ width: s.width }}
              animate={{ opacity: dim ? M.select.dimOpacity : 1 }}
              onPress={() => toggleSelect({ kind: 'sticker', stickerId: s.stickerId, index: i })}
            >
              <motion.div
                className={styles.stickerBox}
                style={{ left: s.box.x, top: s.box.y, width: s.box.w, height: s.box.h, rotate: s.box.rotate ?? 0 }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, transition: { ...M.sticker.enter, delay: delayIn } }}
                exit={{ scale: 0, opacity: 0, transition: { ...M.sticker.exit, delay: delayOut } }}
              >
                {/* 고르면 이 상자 중심으로 커진다 */}
                <motion.div
                  className={styles.fill}
                  animate={{ scale: isSel ? M.select.stickerScale : 1 }}
                  transition={M.select.spring}
                >
                  {s.crop ? (
                    <StickerCrop id={s.stickerId} crop={s.crop} width={s.box.w} height={s.box.h} />
                  ) : (
                    // 만든 스티커 — 그림 한 장. 처음 들어올 땐 통통 튀며 커진다
                    <motion.div
                      initial={i === fresh ? { scale: 0.2, rotate: -12 } : false}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 11, delay: 0.75 }}
                    >
                      <StickerImage id={s.stickerId} width={s.box.w} height={s.box.h} />
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
              <motion.span
                className={styles.stickerLabel}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { ...M.fade, delay: delayIn } }}
                exit={{ opacity: 0, transition: { ...M.sticker.exit, delay: delayOut } }}
              >
                {s.label}
              </motion.span>
            </SelectableItem>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Card — 이야기 카드 가로 목록. 아래에서 차례로 올라오고, 사라질 때 다시 내려간다.
 * 누르면 고르기 (고른 카드는 위로, 나머지는 아래로 살짝 내려가며 흐려짐)
 */
function CardShelf() {
  const last = SHELF_CARDS[SHELF_CARDS.length - 1]
  const selected = useLobby((s) => s.selected)
  const toggleSelect = useLobby((s) => s.toggleSelect)

  return (
    <div className={cx('scroll-x', styles.shelf)}>
      <div className={styles.cardRow} style={{ width: last.x + CARD_SIZE.small.width + SHELF_CARDS[0].x }}>
        {SHELF_CARDS.map((c, i) => {
          const anySel = selected?.kind === 'card'
          const isSel = anySel && selected.cardId === c.id
          return (
            <motion.div
              key={c.id}
              className={styles.cardMotion}
              style={{ left: c.x, top: c.y }}
              initial={{ y: M.card.rise }}
              animate={{ y: 0, transition: { ...M.card.enter, delay: M.enterDelay + i * M.card.stagger } }}
              exit={{ y: M.card.rise, transition: { ...M.card.exit, delay: i * M.card.exitStagger } }}
            >
              <SelectableItem
                className={styles.cardHit}
                animate={{
                  y: isSel ? M.select.cardLift : anySel ? M.select.cardDrop : 0,
                  opacity: anySel && !isSel ? M.select.dimOpacity : 1,
                }}
                onPress={() => toggleSelect({ kind: 'card', cardId: c.id })}
              >
                <CardSlot id={c.id} style={{ left: 0, top: 0 }} />
              </SelectableItem>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/** 누르면 고르는 칸 — 스크롤하려고 끈 것은 누름으로 치지 않는다 */
function SelectableItem({
  className,
  style,
  animate,
  onPress,
  children,
}: {
  className?: string
  style?: CSSProperties
  animate: TargetAndTransition
  onPress: () => void
  children: ReactNode
}) {
  const { pressHandlers } = usePress({ onPress })
  return (
    <motion.div className={className} style={style} animate={animate} transition={M.select.spring} {...pressHandlers}>
      {children}
    </motion.div>
  )
}

/** Card·Balloon 아래쪽 흐려지는 띠 */
function FadeBand() {
  return <motion.div className={styles.fade} initial={{ opacity: 0 }} animate={fadeIn} exit={fadeOut} />
}

/** Balloon — 풍선 글씨 + 색 고르기 */
function BalloonPanel() {
  const color = useLobby((s) => s.balloonColor)
  const setColor = useLobby((s) => s.setBalloonColor)
  // 글씨가 있으면 붙일 준비 완료 — 살짝 떠올라 있다 (큰 화면을 누르면 거기에 붙음)
  const isSel = useLobby(isBalloonReady)

  return (
    <motion.div className={styles.fill} initial={{ opacity: 0 }} animate={fadeIn} exit={fadeOut}>
      <motion.div
        className={styles.balloon}
        data-selected={isSel || undefined}
        style={{ backgroundColor: color }}
        animate={{ scale: isSel ? M.select.balloonScale : 1, y: isSel ? M.select.balloonLift : 0 }}
        transition={M.select.spring}
      >
        <BalloonInput light={isLight(color)} />
      </motion.div>
      {BALLOON_COLORS.map((c) => {
        const selected = c.color === color
        return (
          <Pressable
            key={c.color}
            className={styles.swatch}
            style={{ left: c.x, top: c.y, backgroundColor: c.color }}
            data-selected={selected || undefined}
            pressedScale={0.88}
            aria-label={`풍선 색 ${c.color}`}
            aria-pressed={selected}
            onPress={() => setColor(c.color)}
          >
            {selected && (
              <img
                className={styles.check}
                src={checkSvg}
                alt=""
                draggable={false}
                data-dark={isLight(c.color) || undefined}
              />
            )}
          </Pressable>
        )
      })}
    </motion.div>
  )
}

/** 밝은 색 위에서는 흰 체크가 안 보이므로 어둡게 */
function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 200
}
