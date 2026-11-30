import { motion, type HTMLMotionProps } from 'motion/react'
import { usePress, type PressOptions } from './usePress'

type Feedback = 'scale' | 'opacity' | 'none'

export interface PressableProps
  extends Omit<HTMLMotionProps<'button'>, 'onClick' | 'animate' | 'disabled'>,
    PressOptions {
  /** 눌렸을 때 반응 (기본 scale) */
  feedback?: Feedback
  /** feedback="scale" 일 때 눌린 크기 (기본 0.95) */
  pressedScale?: number
}

const PRESS_SPRING = { type: 'spring', stiffness: 700, damping: 32 } as const

/**
 * 모든 버튼의 기본 컴포넌트.
 * <Pressable onPress={...} onLongPress={...}>…</Pressable>
 */
export function Pressable({
  onPress,
  onLongPress,
  longPressMs,
  slop,
  disabled,
  feedback = 'scale',
  pressedScale = 0.95,
  children,
  ...rest
}: PressableProps) {
  const { pressed, pressHandlers } = usePress({ onPress, onLongPress, longPressMs, slop, disabled })

  const animate =
    feedback === 'scale'
      ? { scale: pressed ? pressedScale : 1 }
      : feedback === 'opacity'
        ? { opacity: pressed ? 0.55 : 1 }
        : undefined

  return (
    <motion.button
      type="button"
      {...rest}
      {...pressHandlers}
      disabled={disabled}
      animate={animate}
      transition={PRESS_SPRING}
      // 키보드(Enter/Space)로 누른 경우에만 click 을 onPress 로 연결 — 터치는 pointer 로 처리
      onClick={(e) => {
        if (e.detail === 0) onPress?.()
      }}
    >
      {children}
    </motion.button>
  )
}
