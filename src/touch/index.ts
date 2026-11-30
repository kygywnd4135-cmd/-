/**
 * 터치 인터랙션 도구 모음 — 화면 코드에서는 여기서 가져다 쓴다.
 *
 * | 하고 싶은 것                    | 쓰는 것                                   |
 * |---------------------------------|-------------------------------------------|
 * | 버튼 / 탭 / 길게 누르기         | <Pressable> 또는 usePress                 |
 * | 좌우·상하로 넘기기              | useSwipe                                  |
 * | 화면 사이로 끌어다 놓기         | <Draggable> + useDropZone (+ <DragLayer>) |
 * | 스티커 이동·확대·회전           | <TransformCanvas> + <TransformItem>       |
 * | 가로/세로 스크롤 목록           | className="scroll-x" / "scroll-y"         |
 */
export { Pressable, type PressableProps } from './Pressable'
export { usePress, type PressOptions } from './usePress'
export { useSwipe, type SwipeDirection, type SwipeOptions } from './useSwipe'
export { Draggable } from './dnd/Draggable'
export { useDraggable, type DragActivation } from './dnd/useDraggable'
export { useDropZone } from './dnd/useDropZone'
export { DragLayer } from './dnd/DragLayer'
export type { DropEvent } from './dnd/dndStore'
export { TransformCanvas, TransformItem, type Transform } from './transform/TransformCanvas'
