import { AnimatePresence, motion, type Variants } from 'motion/react'
import type { ScreenId } from '../device/spec'
import { getScene, resolveSmallScene } from '../scenes/registry'
import { currentScene, useFlow } from './flowStore'
import styles from './SceneSlot.module.css'

const variants: Variants = {
  enter: (dir: 1 | -1) => ({ opacity: 0, x: 16 * dir }),
  center: { opacity: 1, x: 0, pointerEvents: 'auto' },
  exit: (dir: 1 | -1) => ({ opacity: 0, x: -16 * dir, pointerEvents: 'none' }),
}

/** 한 화면(small 또는 main)에 현재 씬을 그리고, 씬이 바뀌면 전환 애니메이션을 한다 */
export function SceneSlot({ screen }: { screen: ScreenId }) {
  const history = useFlow((s) => s.history)
  const direction = useFlow((s) => s.direction)

  const scene = screen === 'main' ? getScene(currentScene(history)) : resolveSmallScene(history)
  const Content = screen === 'main' ? scene.Main : scene.Small

  return (
    <AnimatePresence initial={false} custom={direction}>
      <motion.div
        key={scene.id}
        className={styles.layer}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {Content ? <Content scene={scene} /> : null}
      </motion.div>
    </AnimatePresence>
  )
}
