import { cx } from '../lib/cx'
import { Pressable, type PressableProps } from '../touch/Pressable'
import styles from './PillButton.module.css'

/**
 * 검정 알약 버튼 — Figma "메인버튼" (1483:19285)
 * 예) "오늘의 이야기 확인", "스티커 붙이러 가기"
 */
export function PillButton({ className, children, ...rest }: PressableProps) {
  return (
    <Pressable {...rest} className={cx(styles.pill, className)}>
      {children}
    </Pressable>
  )
}
