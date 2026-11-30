import { motion } from 'motion/react'
import { cx } from '../../lib/cx'
import { Pressable } from '../../touch/Pressable'
import { LOBBY_MODES, useLobby, type LobbyMode } from './lobbyStore'
import styles from './ModeToggle.module.css'

const LABEL: Record<LobbyMode, string> = { sticker: '스티커 보기', card: '카드 보기', balloon: '풍선 보기' }

/**
 * Figma "Component 1" (1500:17457, 125×40) 의 세 상태는 검은 원의 위치와
 * 아이콘 불투명도(선택 1 / 나머지 0.5)만 다르다 → 한 장의 SVG 로 그리고 원을 미끄러지게 옮긴다.
 * 모양·좌표는 Figma 에서 내보낸 SVG 값 그대로.
 */
const KNOB_CX: Record<LobbyMode, number> = { sticker: 20.476, card: 62.3474, balloon: 104.347 }

const KNOB_SPRING = { type: 'spring', stiffness: 520, damping: 34, mass: 0.9 } as const
const ICON_FADE = { duration: 0.2, ease: [0.2, 0.8, 0.2, 1] } as const

export function ModeToggle({ className }: { className?: string }) {
  const mode = useLobby((s) => s.mode)
  const setMode = useLobby((s) => s.setMode)
  const iconOpacity = (m: LobbyMode) => (m === mode ? 1 : 0.5)

  return (
    <div className={cx(styles.toggle, className)} role="tablist" aria-label="보기 선택">
      <svg className={styles.art} width="125" height="40" viewBox="0 0 125 40" fill="none" aria-hidden>
        {/* 바탕 */}
        <rect width="125" height="40" rx="20" fill="#D9D9D9" />
        {/* 검은 원 — 선택한 칸으로 미끄러진다 */}
        <motion.circle
          cx={KNOB_CX.sticker}
          cy="19.6527"
          r="18.3474"
          fill="black"
          initial={false}
          animate={{ x: KNOB_CX[mode] - KNOB_CX.sticker }}
          transition={KNOB_SPRING}
        />
        {/* Sticker — 별 */}
        <motion.path
          d="M21.8474 10.0789C22.8711 8.73078 25.0218 9.48016 24.986 11.1725L24.9052 14.9979C24.8893 15.7548 25.3624 16.4358 26.0773 16.6849L29.6905 17.9439C31.289 18.5008 31.2409 20.7779 29.6203 21.2668L25.9572 22.3721C25.2324 22.5908 24.7309 23.2513 24.7149 24.0081L24.6341 27.8336C24.5984 29.5259 22.418 30.1838 21.4521 28.7937L19.269 25.6513C18.837 25.0296 18.0539 24.7568 17.3292 24.9754L13.666 26.0807C12.0454 26.5697 10.7459 24.6993 11.7696 23.3511L14.0835 20.3038C14.5413 19.7009 14.5588 18.8718 14.1269 18.2501L11.9437 15.1077C10.9779 13.7176 12.3552 11.9037 13.9537 12.4607L17.5669 13.7196C18.2818 13.9687 19.0757 13.7292 19.5335 13.1263L21.8474 10.0789Z"
          fill="white"
          initial={false}
          animate={{ opacity: iconOpacity('sticker') }}
          transition={ICON_FADE}
        />
        {/* Card — 네모 */}
        <motion.rect
          x="54.6129"
          y="10.0422"
          width="15.7263"
          height="19.2211"
          rx="3.49474"
          fill="white"
          initial={false}
          animate={{ opacity: iconOpacity('card') }}
          transition={ICON_FADE}
        />
        {/* Balloon — 말풍선 */}
        <motion.path
          d="M95.1287 19.3053C95.1287 14.3347 99.1581 10.3053 104.129 10.3053V10.3053C109.099 10.3053 113.129 14.3347 113.129 19.3053V27.4482C113.129 27.9215 112.745 28.3053 112.272 28.3053H104.129C99.1581 28.3053 95.1287 24.2759 95.1287 19.3053V19.3053Z"
          fill="white"
          initial={false}
          animate={{ opacity: iconOpacity('balloon') }}
          transition={ICON_FADE}
        />
      </svg>

      {LOBBY_MODES.map((m, i) => (
        <Pressable
          key={m}
          className={styles.zone}
          style={{ left: `${(i * 100) / 3}%` }}
          feedback="none"
          role="tab"
          aria-selected={m === mode}
          aria-label={LABEL[m]}
          onPress={() => setMode(m)}
        />
      ))}
    </div>
  )
}
