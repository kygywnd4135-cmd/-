import { AnimatePresence, motion } from 'motion/react'
import { PillButton } from '../../components/PillButton'
import { useFlow } from '../../flow/flowStore'
import { cx } from '../../lib/cx'
import { StickerCrop } from '../../stickers'
import { Pressable } from '../../touch/Pressable'
import { useSwipe } from '../../touch/useSwipe'
import gridBl from '../lobby/assets/board/grid-bl.svg'
import gridBr from '../lobby/assets/board/grid-br.svg'
import gridTl from '../lobby/assets/board/grid-tl.svg'
import gridTr from '../lobby/assets/board/grid-tr.svg'
import { buildMonth, WEEKDAYS, type CalendarCell } from './calendarData'
import { useCalendar } from './calendarStore'
import styles from './Calendar.module.css'

/** Figma 칸 배치: 81.71×113, 가로 간격 8, 세로 간격 6, 칸 영역 높이 589 (5줄 기준) */
const CELL_W = 81.714
const COL_STEP = CELL_W + 8
const ROW_GAP = 6
const AREA_H = 589
const FIGMA_ROW_H = 113

/**
 * 달력뷰 — 큰 화면(본체). Figma "달력뷰" (1500:11731).
 * 날짜 칸마다 그날의 색과 스티커. 좌우로 넘기면 이전/다음 달 (작은 화면 화살표와 같음).
 * 달에 따라 4~6줄 — 칸 영역 높이는 그대로 두고 줄 높이를 나눈다.
 */
export function CalendarMain() {
  const go = useFlow((s) => s.go)
  const year = useCalendar((s) => s.year)
  const month = useCalendar((s) => s.month)
  const direction = useCalendar((s) => s.direction)
  const shift = useCalendar((s) => s.shift)
  const { swipeHandlers } = useSwipe({
    axis: 'x',
    onSwipe: (dir) => {
      if (dir === 'left') shift(1)
      else if (dir === 'right') shift(-1)
    },
  })

  const rows = buildMonth(year, month)
  const rowH = (AREA_H - (rows.length - 1) * ROW_GAP) / rows.length
  // 줄이 6개라 칸이 낮아지면 스티커도 같이 줄인다 (4줄로 커질 때는 Figma 크기 그대로)
  const stickerScale = Math.min(1, rowH / FIGMA_ROW_H)
  const cells = rows.flatMap((row, r) =>
    row.map((cell, c) => ({ cell, left: c * COL_STEP, top: r * (rowH + ROW_GAP) })),
  )

  return (
    <div className={cx(styles.screen, styles.main)}>
      <div className={styles.weekdays}>
        {WEEKDAYS.map((w, i) => (
          <span key={i} className={styles.weekday}>
            {w}
          </span>
        ))}
      </div>

      <div className={styles.gridArea} {...swipeHandlers}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={`${year}-${month}`}
            className={styles.monthLayer}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * 60, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -60, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {cells.map(({ cell, left, top }) => (
              <DayCell key={cell.key} cell={cell} left={left} top={top} height={rowH} />
            ))}
            {/* 스티커는 칸 밖으로 삐져나오므로 모든 칸 위에 따로 그린다 */}
            {cells.map(({ cell, left, top }) => (
              <DayStickerView key={cell.key} cell={cell} left={left} top={top} scale={stickerScale} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={styles.fadeWhite} />

      <PillButton className={styles.mainButton} onPress={() => go('keywords')}>
        오늘의 이야기 확인
      </PillButton>
      <Pressable className={styles.gridButton} aria-label="메인 로비로" onPress={() => go('lobby')}>
        <img src={gridTl} alt="" style={{ left: 21.44, top: 20.44 }} />
        <img src={gridTr} alt="" style={{ left: 37.18, top: 20.44 }} />
        <img src={gridBl} alt="" style={{ left: 21.44, top: 36.18 }} />
        <img src={gridBr} alt="" style={{ left: 37.18, top: 36.18 }} />
      </Pressable>
    </div>
  )
}

function DayCell({ cell, left, top, height }: { cell: CalendarCell; left: number; top: number; height: number }) {
  return (
    <div
      className={styles.day}
      style={{
        left,
        top,
        height,
        background: cell.entry?.color,
        // 앞뒤 달 날짜는 흐리게 (Figma 30%)
        opacity: cell.inMonth ? 1 : 0.3,
      }}
    >
      <span className={styles.dayNumber}>{cell.day}</span>
    </div>
  )
}

function DayStickerView({ cell, left, top, scale }: { cell: CalendarCell; left: number; top: number; scale: number }) {
  const s = cell.entry?.sticker
  if (!s) return null
  return (
    <div
      className={styles.sticker}
      style={{
        left: left + s.x * scale,
        top: top + s.y * scale,
        // Figma 회전은 반시계가 + → CSS 는 부호 반대. 상자 왼쪽 위 기준으로 돈다
        transform: `scale(${scale}) rotate(${-(s.rotation ?? 0)}deg)`,
        // 앞뒤 달 날짜의 스티커는 더 흐리게 (Figma 20%)
        opacity: cell.inMonth ? 1 : 0.2,
      }}
    >
      <StickerCrop id={s.id} crop={s.crop} width={s.w} height={s.h} />
    </div>
  )
}
