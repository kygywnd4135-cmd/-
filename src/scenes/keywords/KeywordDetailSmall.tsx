import { GridBackground } from '../../components/GridBackground'
import { getBubble, KEYWORDS } from './keywordData'
import { useKeywords } from './keywordStore'
import styles from './KeywordDetail.module.css'

/**
 * 오늘의 키워드 정리 – 상세, 작은 화면. Figma "모듈 - 오늘의 키워드 정리 - 상세" (1500:9485).
 * 누른 동그라미의 색 배경에 꼬리표와 생각을 크게.
 */
export function KeywordDetailSmall() {
  const b = getBubble(useKeywords((s) => s.openId))
  if (!b) return null
  const k = KEYWORDS[b.kind]
  return (
    <div className={styles.screen} style={{ background: k.detailColor }}>
      <GridBackground offsetX={19.56} offsetY={40.85} background="transparent" lineColor="rgba(234, 234, 234, 0.31)" />
      <span className={styles.smallTag}>{b.tag}</span>
      <h1 className={styles.smallTitle}>{b.text}</h1>
    </div>
  )
}
