import { useEffect, useState } from 'react'
import { STAGE_SIZE, VIEWPORT_MARGIN } from './spec'

export interface StageFit {
  scale: number
  left: number
  top: number
}

interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

let probe: HTMLDivElement | null = null

/** env(safe-area-inset-*) 값을 숫자로 읽는다 (상태 표시줄, 홈 인디케이터 영역) */
function readSafeArea(): Insets {
  if (!probe) {
    probe = document.createElement('div')
    probe.style.cssText =
      'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);'
    document.body.appendChild(probe)
  }
  const s = getComputedStyle(probe)
  return {
    top: parseFloat(s.paddingTop) || 0,
    right: parseFloat(s.paddingRight) || 0,
    bottom: parseFloat(s.paddingBottom) || 0,
    left: parseFloat(s.paddingLeft) || 0,
  }
}

function computeFit(): StageFit {
  const inset = readSafeArea()
  const availW = window.innerWidth - inset.left - inset.right - VIEWPORT_MARGIN * 2
  const availH = window.innerHeight - inset.top - inset.bottom - VIEWPORT_MARGIN * 2
  const scale = Math.max(0.1, Math.min(availW / STAGE_SIZE.width, availH / STAGE_SIZE.height))
  return {
    scale,
    left: Math.round(inset.left + VIEWPORT_MARGIN + (availW - STAGE_SIZE.width * scale) / 2),
    top: Math.round(inset.top + VIEWPORT_MARGIN + (availH - STAGE_SIZE.height * scale) / 2),
  }
}

/** 뷰포트(아이패드 화면)에 스테이지가 꽉 차도록 배율과 위치를 계산한다 */
export function useViewportFit(): StageFit {
  const [fit, setFit] = useState(computeFit)

  useEffect(() => {
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setFit(computeFit()))
    }
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    window.visualViewport?.addEventListener('resize', update)
    update()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])

  return fit
}
