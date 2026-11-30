import { GridBackground } from '../../components/GridBackground'
import chevronSvg from '../lobby/assets/chevron-down.svg'
import { countByKind, KEYWORD_ORDER, KEYWORDS } from './keywordData'
import styles from './Keywords.module.css'

/**
 * 오늘의 키워드 정리 — 작은 화면(모듈). Figma "모듈 - 오늘의 키워드 정리" (1500:6662).
 * 생각 종류별로 오늘 몇 번 나왔는지.
 */
export function KeywordsSmall() {
  const counts = countByKind()
  return (
    <div className={styles.screen}>
      <GridBackground offsetX={19.56} offsetY={40.85} />
      <h1 className={styles.title}>Today’s Keyword</h1>
      <div className={styles.boxes}>
        {KEYWORD_ORDER.map((kind) => {
          const k = KEYWORDS[kind]
          return (
            <div key={kind} className={styles.box} style={{ background: overBackground(k.color, k.boxOpacity) }}>
              <span className={styles.boxTag}>{k.label}</span>
              <span
                className={styles.count}
                style={k.countColor ? { color: k.countColor } : { color: '#000', mixBlendMode: 'overlay' }}
              >
                {counts[kind]}
              </span>
            </div>
          )
        })}
      </div>
      <img className={styles.chevron} src={chevronSvg} alt="" draggable={false} />
    </div>
  )
}

/**
 * Figma: 칸 색 80% + 배경 흐림 66 — 흐려진 격자는 거의 배경색(#f8f6f7) 한 색이 되므로 미리 섞은 단색으로 칠한다.
 * (반투명으로 두면 overlay 로 섞은 숫자가 Figma 보다 어둡게 나온다)
 */
function overBackground(hex: string, alpha: number) {
  const bg = [0xf8, 0xf6, 0xf7]
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  return `rgb(${c.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha))).join(', ')})`
}
