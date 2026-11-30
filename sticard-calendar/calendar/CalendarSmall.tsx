import { AnimatePresence, motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { cx } from '../../lib/cx'
import { Pressable } from '../../touch/Pressable'
import { useCalendar } from './calendarStore'
import { DotChevron } from './DotChevron'
import styles from './Calendar.module.css'

/**
 * 달력뷰 — 작은 화면(모듈). Figma "모듈 - 달력뷰" (1500:6327).
 * 연도 + 큰 월 숫자, 양옆 점 화살표로 이전/다음 달.
 */
export function CalendarSmall() {
  const year = useCalendar((s) => s.year)
  const month = useCalendar((s) => s.month)
  const direction = useCalendar((s) => s.direction)
  const shift = useCalendar((s) => s.shift)

  return (
    <div className={cx(styles.screen, styles.small)}>
      <GridBackground offsetX={19.56} offsetY={40.85} />
      <p className={styles.year}>{year}</p>
      <AnimatePresence initial={false} custom={direction}>
        <motion.p
          key={`${year}-${month}`}
          className={styles.month}
          custom={direction}
          variants={{
            enter: (d: number) => ({ y: d * 24, opacity: 0 }),
            center: { y: 0, opacity: 1 },
            exit: (d: number) => ({ y: d * -24, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {month}
        </motion.p>
      </AnimatePresence>
      <Pressable className={cx(styles.arrow, styles.arrowPrev)} aria-label="이전 달" onPress={() => shift(-1)}>
        <DotChevron dir="left" />
      </Pressable>
      <Pressable className={cx(styles.arrow, styles.arrowNext)} aria-label="다음 달" onPress={() => shift(1)}>
        <DotChevron dir="right" />
      </Pressable>
    </div>
  )
}
