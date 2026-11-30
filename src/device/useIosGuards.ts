import { useEffect } from 'react'

/**
 * iOS Safari 기본 동작 막기
 * - 두 손가락 확대(gesturestart/gesturechange)
 * - 길게 눌렀을 때 나오는 메뉴(contextmenu)
 * - 여러 손가락 touchmove 로 생기는 페이지 확대
 * - 맥 Chrome 트랙패드 핀치(ctrl + wheel)로 생기는 페이지 확대
 * 앱 안의 핀치·회전 제스처는 pointer / 캔버스 자체 이벤트로 처리하므로 영향 없다.
 */
export function useIosGuards() {
  useEffect(() => {
    const prevent = (e: Event) => {
      // 글 입력 칸에서는 길게 눌러 붙여넣기 메뉴 등을 허용
      const t = e.target as Element | null
      if (e.type === 'contextmenu' && t?.closest?.('input, textarea, [contenteditable]')) return
      if (e.cancelable) e.preventDefault()
    }
    const preventMultiTouch = (e: TouchEvent) => {
      if (e.touches.length > 1 && e.cancelable) e.preventDefault()
    }
    const preventZoomWheel = (e: WheelEvent) => {
      if (e.ctrlKey && e.cancelable) e.preventDefault()
    }
    const opts: AddEventListenerOptions = { passive: false }
    document.addEventListener('gesturestart', prevent, opts)
    document.addEventListener('gesturechange', prevent, opts)
    document.addEventListener('contextmenu', prevent)
    document.addEventListener('touchmove', preventMultiTouch, opts)
    document.addEventListener('wheel', preventZoomWheel, opts)
    return () => {
      document.removeEventListener('gesturestart', prevent)
      document.removeEventListener('gesturechange', prevent)
      document.removeEventListener('contextmenu', prevent)
      document.removeEventListener('touchmove', preventMultiTouch)
      document.removeEventListener('wheel', preventZoomWheel)
    }
  }, [])
}
