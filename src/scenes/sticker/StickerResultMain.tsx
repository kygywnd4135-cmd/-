import { motion } from 'motion/react'
import { GridBackground } from '../../components/GridBackground'
import { useFlow } from '../../flow/flowStore'
import { Pressable } from '../../touch/Pressable'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import stickerLetsGo from './assets/sticker-lets-go.webp'
import { SHELF_STICKERS } from '../lobby/lobbyData'
import { useLobby } from '../lobby/lobbyStore'
import { useTalk } from './talkStore'
import { DEMO_SENTENCE } from './useSpeech'
import styles from './StickerResult.module.css'

/**
 * 오늘의 스티커 완성 — 큰 화면. Figma "본체 - 스티커+이미지 추가!" (1500:14324).
 * 주인공에게 해 준 말(초록) + 완성된 스티커 (작았다가 통통 튀며 커짐) + 한마디 + "스티커 붙이러 가기".
 * 스티커 그림은 지금 Figma 의 LET'S GO 토끼 하나 (말에 따라 바뀌는 건 AI 연결 뒤)
 */
export function StickerResultMain() {
  const go = useFlow((s) => s.go)
  const back = useFlow((s) => s.back)
  const said = useTalk((s) => s.message).trim()
  // Figma 예시 문장이면 Figma 줄바꿈 그대로, 아니면 자연스럽게 줄바꿈
  const message = !said || said === DEMO_SENTENCE ? '언제나처럼 무서워도\n천천히 하나씩 해보는거야!' : said

  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} lineColor="#e6e6e6" />

      <motion.p className={styles.done} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        오늘의 스티커 완성!
      </motion.p>
      <motion.p className={styles.message} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
        {message}
      </motion.p>

      {/* 스티커 — 작았다가 통통 튀며 커진다 */}
      <motion.img
        className={styles.sticker}
        src={stickerLetsGo}
        alt="오늘의 스티커"
        draggable={false}
        initial={{ scale: 0.15, opacity: 0, rotate: -14 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{
          scale: { type: 'spring', stiffness: 200, damping: 11, mass: 0.9, delay: 0.35 },
          rotate: { type: 'spring', stiffness: 180, damping: 10, delay: 0.35 },
          opacity: { duration: 0.15, delay: 0.35 },
        }}
      />

      <motion.p className={styles.note} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.9 }}>
        {'무서웠던 오늘이,\n다음 걸음을 위한 응원이 되었어요.'}
      </motion.p>

      {/* 아래 흐림 띠 + 버튼 */}
      <div className={styles.fade} />
      <motion.div className={styles.ctaWrap} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 1.1 }}>
        <Pressable
          className={styles.cta}
          pressedScale={0.97}
          onPress={() => {
            // 만든 스티커를 로비 스티커 목록 맨 뒤에 넣고 골라 둔다 → 큰 화면을 누르면 바로 붙음
            useLobby.getState().addMadeSticker('made-lets-go', SHELF_STICKERS.length)
            go('lobby')
          }}
        >
          스티커 붙이러 가기
        </Pressable>
      </motion.div>

      <Pressable className={styles.back} aria-label="뒤로" onPress={back}>
        <img src={chevronSvg} alt="" draggable={false} />
      </Pressable>
    </div>
  )
}
