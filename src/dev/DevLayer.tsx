import { useEffect } from 'react'
import { useWakeLock } from '../device/useWakeLock'
import { currentScene, useFlow } from '../flow/flowStore'
import { getScene } from '../scenes/registry'
import { Pressable } from '../touch/Pressable'
import { usePress } from '../touch/usePress'
import { DevPanel } from './DevPanel'
import { useDev } from './devStore'
import { TouchVisualizer } from './TouchVisualizer'
import styles from './dev.module.css'

/**
 * 개발 도구 묶음 (스테이지 바깥, 실제 화면 크기 기준으로 그려짐)
 * - 세 손가락 탭 / 왼쪽 위 모서리 길게 누르기 / 키보드 ` / (맥) 오른쪽 아래 DEV 버튼 → 패널 열기
 * - 키보드 → / ← : 다음 화면 / 뒤로
 */
export function DevLayer() {
  const showTouches = useDev((s) => s.showTouches)
  const showOutlines = useDev((s) => s.showOutlines)
  const keepAwake = useDev((s) => s.keepAwake)
  const togglePanel = useDev((s) => s.togglePanel)

  useWakeLock(keepAwake)

  useEffect(() => {
    document.documentElement.toggleAttribute('data-dev-outline', showOutlines)
  }, [showOutlines])

  // 세 손가락 탭
  useEffect(() => {
    const touching = new Set<number>()
    let armed = false
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      // 새 터치 묶음의 첫 손가락 — 이전에 정리되지 않은 손가락 기록은 버린다
      if (e.isPrimary) {
        touching.clear()
        armed = false
      }
      touching.add(e.pointerId)
      if (touching.size >= 3) armed = true
    }
    const up = (e: PointerEvent) => {
      if (!touching.delete(e.pointerId)) return
      if (touching.size === 0 && armed) {
        armed = false
        if (e.type === 'pointerup') useDev.getState().togglePanel()
      }
    }
    const opts = { capture: true }
    window.addEventListener('pointerdown', down, opts)
    window.addEventListener('pointerup', up, opts)
    window.addEventListener('pointercancel', up, opts)
    return () => {
      window.removeEventListener('pointerdown', down, opts)
      window.removeEventListener('pointerup', up, opts)
      window.removeEventListener('pointercancel', up, opts)
    }
  }, [])

  // 키보드 (맥에서 개발할 때)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const flow = useFlow.getState()
      if (e.key === '`') useDev.getState().togglePanel()
      else if (e.key === 'Escape') useDev.getState().set({ panelOpen: false })
      else if (e.key === 'ArrowLeft') flow.back()
      else if (e.key === 'ArrowRight') {
        const next = getScene(currentScene(flow.history)).next
        if (next) flow.go(next)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const { pressHandlers } = usePress({ onLongPress: togglePanel, longPressMs: 800 })

  return (
    <>
      <div className={styles.hotspot} {...pressHandlers} />
      <Pressable className={`mouse-only ${styles.devButton}`} feedback="opacity" onPress={togglePanel}>
        DEV
      </Pressable>
      {showTouches && <TouchVisualizer />}
      <DevPanel />
    </>
  )
}
