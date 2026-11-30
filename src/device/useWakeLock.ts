import { useEffect } from 'react'

/** 시연 중 아이패드 화면이 꺼지지 않게 한다 (지원하지 않는 환경에서는 아무 일도 하지 않음) */
export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let disposed = false

    const acquire = async () => {
      if (disposed || document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        lock = await navigator.wakeLock.request('screen')
      } catch {
        // 사용자 제스처가 필요하거나 지원하지 않음 — 다음 터치 때 다시 시도
      }
    }

    const onVisible = () => void acquire()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pointerdown', onVisible, { capture: true })
    void acquire()

    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pointerdown', onVisible, { capture: true })
      lock?.release().catch(() => {})
    }
  }, [enabled])
}
