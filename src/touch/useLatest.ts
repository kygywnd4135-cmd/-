import { useLayoutEffect, useRef } from 'react'

/** 매 렌더의 최신 값을 담는 ref — 제스처 핸들러가 오래된 콜백을 부르지 않게 한다 */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}
