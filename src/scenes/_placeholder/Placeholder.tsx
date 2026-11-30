import { GridBackground } from '../../components/GridBackground'
import { PillButton } from '../../components/PillButton'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import { SECTION_LABEL, type SceneProps } from '../types'
import styles from './Placeholder.module.css'

/** 아직 구현 전인 화면의 임시 작은 화면 */
export function PlaceholderSmall({ scene }: SceneProps) {
  return (
    <div className={styles.fill}>
      <GridBackground />
      <div className={styles.smallBody}>
        <span className={styles.display}>{SECTION_LABEL[scene.section]}</span>
        <span className={styles.smallTitle}>{scene.title}</span>
        <span className={styles.meta}>small · Figma {scene.figma.small ?? '—'}</span>
      </div>
    </div>
  )
}

/** 아직 구현 전인 화면의 임시 큰 화면 — Figma 순서대로 넘겨 볼 수 있다 */
export function PlaceholderMain({ scene }: SceneProps) {
  const go = useFlow((s) => s.go)
  const back = useFlow((s) => s.back)
  const canGoBack = useFlow((s) => s.history.length > 1)

  return (
    <div className={styles.fill}>
      <GridBackground />
      <div className={styles.mainBody}>
        <span className={styles.slab}>{SECTION_LABEL[scene.section]}</span>
        <h1 className={styles.mainTitle}>{scene.title}</h1>
        <p className={styles.meta}>main · Figma {scene.figma.main ?? '—'}</p>
        <p className={styles.note}>인터랙션 설명을 받으면 이 화면을 구현합니다</p>
      </div>
      <div className={styles.actions}>
        {scene.next && <PillButton onPress={() => go(scene.next!)}>다음 화면</PillButton>}
        {canGoBack && (
          <Pressable className={styles.textButton} feedback="opacity" onPress={back}>
            이전으로
          </Pressable>
        )}
      </div>
    </div>
  )
}
