import type { CSSProperties, ReactNode } from 'react'
import { useDraggable, type DraggableOptions } from './useDraggable'

export interface DraggableProps<T> extends Omit<DraggableOptions<T>, 'ghost'> {
  /** 생략하면 children 이 그대로 ghost 가 된다 */
  ghost?: DraggableOptions<T>['ghost']
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/**
 * 끌어서 옮길 수 있는 요소.
 * <Draggable id="sticker-1" data={{ stickerId: 1 }} activation={{ axis: 'y' }}>…</Draggable>
 */
export function Draggable<T>({ ghost, className, style, children, ...options }: DraggableProps<T>) {
  const { isDragging, dragHandlers } = useDraggable({ ...options, ghost: ghost ?? children })
  return (
    <div
      className={className}
      style={{ ...style, opacity: isDragging ? 0 : undefined }}
      data-draggable={options.id}
      {...dragHandlers}
    >
      {children}
    </div>
  )
}
