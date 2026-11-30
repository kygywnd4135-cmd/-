import { useRef, useState } from 'react'
import { GridBackground } from '../../components/GridBackground'
import { cx } from '../../lib/cx'
import { STICKERS, StickerImage, getSticker, isStickerDrag, type StickerDrag } from '../../stickers'
import {
  Draggable,
  Pressable,
  TransformCanvas,
  TransformItem,
  useDropZone,
  useSwipe,
} from '../../touch'
import styles from './TouchLab.module.css'

/** 작은 화면 목록에서의 스티커 높이 (design px) */
const RAIL_STICKER_HEIGHT = 120

/**
 * 터치 실험실 — 아이패드에서 제스처 기반이 잘 동작하는지 확인하는 개발용 화면.
 * 작은 화면: 전체 스티커 가로 스크롤 목록. 좌우로 넘기고, 아래로 끌면 큰 화면에 붙는다.
 */
export function TouchLabSmall() {
  return (
    <div className={styles.fill}>
      <GridBackground />
      <p className={styles.smallHint}>좌우로 넘기기 · 아래로 끌어서 큰 화면에 붙이기 · 스티커 {STICKERS.length}종</p>
      <div className={cx('scroll-x', styles.rail)}>
        {STICKERS.map((s) => (
          <Draggable<StickerDrag>
            key={s.id}
            id={`rail-${s.id}`}
            data={{ kind: 'sticker', stickerId: s.id }}
            activation={{ axis: 'y', distance: 8 }}
            className={styles.railItem}
          >
            <StickerImage id={s.id} height={RAIL_STICKER_HEIGHT} />
          </Draggable>
        ))}
      </div>
    </div>
  )
}

interface Placed {
  key: string
  stickerId: string
  x: number
  y: number
}

/** 큰 화면: 붙인 스티커를 이동·확대·회전, 길게 눌러 삭제. 아래쪽에 탭/스와이프 테스트. */
export function TouchLabMain() {
  const [placed, setPlaced] = useState<Placed[]>([])
  const [log, setLog] = useState('작은 화면의 스티커를 아래로 끌어 와 보세요')
  const seq = useRef(0)
  const nameOf = (id: string) => getSticker(id)?.name ?? id

  const { zoneProps, isOver, canDrop } = useDropZone<StickerDrag>({
    id: 'touch-lab-board',
    accepts: isStickerDrag,
    onDrop: (e) => {
      const key = `p${++seq.current}`
      setPlaced((list) => [...list, { key, stickerId: e.data.stickerId, x: e.itemTopLeft.x, y: e.itemTopLeft.y }])
      setLog(`드롭: ${nameOf(e.data.stickerId)}  (${Math.round(e.itemCenter.x)}, ${Math.round(e.itemCenter.y)})`)
    },
  })

  const { swipeHandlers } = useSwipe({
    onSwipe: (dir, info) =>
      setLog(`스와이프 ${dir}  ·  ${Math.round(info.distance)}px  ·  ${info.velocity.toFixed(2)}px/ms`),
  })

  return (
    <div className={styles.fill}>
      <GridBackground />

      <div {...zoneProps} className={cx(styles.board, canDrop && styles.canDrop, isOver && styles.over)}>
        <TransformCanvas className={styles.canvas}>
          {placed.map((p) => (
            <TransformItem
              key={p.key}
              id={p.key}
              initial={{ x: p.x, y: p.y }}
              onTap={() => setLog(`탭: ${nameOf(p.stickerId)}`)}
              onLongPress={() => {
                setPlaced((list) => list.filter((q) => q.key !== p.key))
                setLog(`길게 누르기: ${nameOf(p.stickerId)} 삭제`)
              }}
              onChangeEnd={(t) => setLog(`이동/확대/회전  ×${t.scale.toFixed(2)}  ${Math.round(t.rotate)}°`)}
            >
              <StickerImage id={p.stickerId} height={RAIL_STICKER_HEIGHT} />
            </TransformItem>
          ))}
        </TransformCanvas>
      </div>

      <div className={styles.log}>{log}</div>
      <p className={`mouse-only ${styles.mouseHint}`}>
        마우스: 끌기 = 이동 · 휠/트랙패드 핀치 = 크기 · ⌥ + 휠 = 회전 · 꾹 누르기 = 삭제
      </p>

      <div className={styles.tools}>
        <Pressable className={styles.tool} onPress={() => setLog('탭')} onLongPress={() => setLog('길게 누르기')}>
          탭 · 길게
        </Pressable>
        <div className={styles.swipePad} {...swipeHandlers}>
          여기서 스와이프
        </div>
        <Pressable className={styles.tool} onPress={() => setPlaced([])}>
          비우기
        </Pressable>
      </div>
    </div>
  )
}
