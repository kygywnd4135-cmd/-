import iCanDoIt from './assets/i-can-do-it.svg'
import rabbitCard from './assets/rabbit-card.webp'
import rabbitWord from './assets/rabbit-word.svg'
import styles from './StoryCardSmall.module.css'

/**
 * 작은 화면에 올라온 오늘의 나 카드 (가로형). Figma 1500:8223.
 * 왼쪽: 초록 조명 + 토끼 + I CAN DO IT!, 오른쪽: Rabbit · 제목 · 설명 · 날짜.
 * ("Rabbit"·"I CAN DO IT!" 은 앱에 없는 글꼴이라 Figma 에서 벡터로 내보낸 그림)
 */
export function StoryCardSmall() {
  return (
    <div className={styles.card}>
      <svg className={styles.spot} width="256" height="252" viewBox="0 0 256 252" aria-hidden>
        <path d="M0 261L102.039 -1H180.684L256 261H0Z" fill="#42ff78" />
      </svg>
      <img className={styles.rabbit} src={rabbitCard} alt="" draggable={false} />
      <img className={styles.shout} src={iCanDoIt} alt="I CAN DO IT!" draggable={false} />

      <img className={styles.word} src={rabbitWord} alt="Rabbit" draggable={false} />
      <p className={styles.title}>{'두려움에 떨었지만\n멋지게 해낸 토끼'}</p>
      <p className={styles.desc}>
        {'겉으로는 덜덜 떨지만,\n속으로는 누구보다 잘하고 싶은 타입이에요.\n머리가 하얘져도 결국 끝까지 말을 이어가는 숨은 끈기가 있어요.'}
      </p>
      <span className={styles.date}>2026.11.30</span>
    </div>
  )
}
