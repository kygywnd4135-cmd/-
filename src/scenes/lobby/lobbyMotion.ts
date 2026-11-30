/**
 * 메인 로비 작은 화면 — 보기(Sticker / Card / Balloon) 바뀔 때의 움직임.
 * 숫자만 바꿔 가며 느낌을 조절하면 된다. 시간 단위는 초.
 */
export const LOBBY_MOTION = {
  /** 새 보기가 들어오기 시작하는 시점 — 이전 보기가 사라지는 중에 겹쳐서 시작 */
  enterDelay: 0.12,

  /** 스티커: 각자 자기 중심으로 작아지며 사라지고, 커지며 나타난다 (왼쪽부터 차례로) */
  sticker: {
    stagger: 0.035,
    exit: { duration: 0.22, ease: [0.4, 0, 1, 1] },
    enter: { type: 'spring', stiffness: 460, damping: 24 },
  },

  /** 카드: 화면 아래에서 "숙숙숙" 올라오고, 사라질 때는 다시 아래로 내려간다 */
  card: {
    /** 화면 아래 얼마나 밑에서 출발하는지 (design px) — 카드가 화면 밖에서 시작하도록 */
    rise: 170,
    stagger: 0.07,
    enter: { type: 'spring', stiffness: 300, damping: 26 },
    exitStagger: 0.04,
    exit: { duration: 0.28, ease: [0.5, 0, 0.9, 0.4] },
  },

  /** 제목·흐림 띠·풍선 화면은 부드럽게 겹쳐 바뀐다 */
  fade: { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] },

  /** 요소를 골랐을 때 (큰 화면에 붙이기 전) */
  select: {
    spring: { type: 'spring', stiffness: 420, damping: 26 },
    /** 고르지 않은 것들의 불투명도 */
    dimOpacity: 0.4,
    /** 스티커: 고른 것이 커진다 */
    stickerScale: 1.18,
    /** 카드: 고른 것은 위로, 나머지는 아래로 (design px) */
    cardLift: -16,
    cardDrop: 10,
    /** 풍선: 살짝 커지며 떠오른다 */
    balloonScale: 1.05,
    balloonLift: -4,
  },
} as const
