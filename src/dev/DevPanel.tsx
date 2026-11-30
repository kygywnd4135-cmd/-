import { AnimatePresence, motion } from 'motion/react'
import { useCurrentScene, useFlow } from '../flow/flowStore'
import { cx } from '../lib/cx'
import { SCENES } from '../scenes/registry'
import { SECTION_LABEL, type Section } from '../scenes/types'
import { Pressable } from '../touch/Pressable'
import { useDev } from './devStore'
import styles from './dev.module.css'

const SECTIONS: Section[] = ['sticker', 'keyword', 'episode', 'dev']

/** 개발 도구 패널 — 아무 화면으로나 이동, 터치/경계 표시 켜고 끄기 */
export function DevPanel() {
  const open = useDev((s) => s.panelOpen)
  const set = useDev((s) => s.set)
  const showTouches = useDev((s) => s.showTouches)
  const showOutlines = useDev((s) => s.showOutlines)
  const keepAwake = useDev((s) => s.keepAwake)
  const current = useCurrentScene()
  const go = useFlow((s) => s.go)
  const back = useFlow((s) => s.back)
  const reset = useFlow((s) => s.reset)
  const close = () => set({ panelOpen: false })

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <motion.aside
            className={styles.panel}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
          >
            <header className={styles.panelHeader}>
              <strong>개발 도구</strong>
              <Pressable className={styles.close} feedback="opacity" onPress={close}>
                닫기
              </Pressable>
            </header>

            <div className={styles.row}>
              <Pressable className={styles.btn} onPress={back}>
                ← 뒤로
              </Pressable>
              <Pressable className={styles.btn} onPress={() => reset()}>
                처음으로
              </Pressable>
            </div>

            <div className={cx('scroll-y', styles.list)}>
              {SECTIONS.map((section) => (
                <section key={section}>
                  <h3 className={styles.sectionTitle}>{SECTION_LABEL[section]}</h3>
                  {SCENES.filter((s) => s.section === section).map((s) => (
                    <Pressable
                      key={s.id}
                      className={cx(styles.sceneItem, s.id === current && styles.sceneItemActive)}
                      feedback="opacity"
                      slop={6}
                      onPress={() => {
                        go(s.id)
                        close()
                      }}
                    >
                      <span>{s.title}</span>
                      <code>{s.id}</code>
                    </Pressable>
                  ))}
                </section>
              ))}
            </div>

            <div className={styles.toggles}>
              <Toggle label="터치 위치 표시" value={showTouches} onChange={(v) => set({ showTouches: v })} />
              <Toggle label="화면 경계 표시" value={showOutlines} onChange={(v) => set({ showOutlines: v })} />
              <Toggle label="화면 꺼짐 방지" value={keepAwake} onChange={(v) => set({ keepAwake: v })} />
            </div>

            <p className={styles.hint}>
              열기: 세 손가락으로 탭 · 왼쪽 위 모서리 길게 누르기 · 키보드 `
              <br />
              키보드 → 다음 화면 · ← 뒤로
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable className={styles.toggle} feedback="opacity" onPress={() => onChange(!value)}>
      <span>{label}</span>
      <span className={styles.switch} data-on={value || undefined} />
    </Pressable>
  )
}
