/**
 * 오늘의 키워드 정리 — Figma 모듈 1500:6662 / 본체 1500:13254 의 값.
 * 위치는 design px, rotate 는 CSS 각도(시계 방향 +).
 */

export type KeywordKind = 'future' | 'body' | 'hope' | 'doubt'

export interface KeywordStyle {
  label: string
  /** 동그라미·칸 색 */
  color: string
  /** 작은 화면 칸은 이 투명도로 (뒤 격자가 흐리게 비침) */
  boxOpacity: number
  /** 작은 화면 숫자 색 — null 이면 검정 + overlay 섞기 (칸 색이 진하게 비침) */
  countColor: string | null
  /** 상세 화면 작은 화면 배경 (Figma 는 신체적 반응 #ff9050 만 있음 — 나머지는 같은 느낌으로 맞춘 임시 색) */
  detailColor: string
}

export const KEYWORDS: Record<KeywordKind, KeywordStyle> = {
  future: { label: '미래상황 걱정', color: '#42ff78', boxOpacity: 0.8, countColor: '#3ab127', detailColor: '#22d65a' },
  body: { label: '신체적 반응', color: '#ffaa79', boxOpacity: 0.8, countColor: null, detailColor: '#ff9050' },
  hope: { label: '희망적 사고', color: '#e4bffd', boxOpacity: 1, countColor: null, detailColor: '#c98af5' },
  doubt: { label: '자기의심', color: '#a9c4ff', boxOpacity: 0.8, countColor: null, detailColor: '#7ea4ff' },
}

/** 작은 화면 칸 순서 */
export const KEYWORD_ORDER: KeywordKind[] = ['future', 'body', 'hope', 'doubt']

/**
 * 큰 화면 동그라미 — 오늘 나온 생각 하나씩 (Figma 레이어 순서, 아래 → 위).
 * cx·cy·rotate 는 Figma 에 그려진 "떨어진 뒤" 모습 참고값 — 실제 자리는 물리 계산(useFallingBubbles)이 정한다
 */
export interface KeywordBubble {
  id: string
  kind: KeywordKind
  /** 동그라미 위 작은 꼬리표 (Figma 에서 "자기 의심" 처럼 띄어 쓴 곳이 있어 따로 둠) */
  tag: string
  text: string
  cx: number
  cy: number
  rotate: number
  /** 글 칸 너비 (기본 164.24) */
  textWidth?: number
  /** 일기(DIARY)에서 이 생각이 나온 부분 — 상세 화면에서 형광펜으로 칠한다 (DIARY 안의 글 그대로) */
  quote: string
  /** 상세 화면 아래 한마디 (줄바꿈 \n). Figma 에는 "하..떨린다" 것만 있고 나머지는 임시 문구 */
  insight: string
}

export const BUBBLE_SIZE = 204.24

export const KEYWORD_BUBBLES: KeywordBubble[] = [
  {
    id: 'shaky',
    kind: 'body',
    tag: '신체적 반응',
    text: '하..떨린다',
    cx: -28 + 259.63 / 2,
    cy: 518 + 259.63 / 2,
    rotate: -19.01,
    quote: '오늘 발표 날이다. 눈 뜨자마자 하.. 떨린다.',
    insight: '심리적인 긴장상태가\n신체적 반응으로도 나타나고 있어요.',
  },
  {
    id: 'believe',
    kind: 'hope',
    tag: '희망적 사고',
    text: '할 수 있다고 믿고 싶어',
    cx: 100 + BUBBLE_SIZE / 2,
    cy: 368 + BUBBLE_SIZE / 2,
    rotate: 0,
    quote: '할 수 있다. 끝나고 나면 분명 별거 아니었다고 할 거다.',
    insight: '불안한 가운데서도\n스스로를 믿어 보려 하고 있어요.',
  },
  {
    id: 'can-i',
    kind: 'doubt',
    tag: '자기 의심',
    text: '내가 할 수 있을까?',
    cx: 204 + BUBBLE_SIZE / 2,
    cy: 546 + BUBBLE_SIZE / 2,
    rotate: 0,
    quote: '내가 할 수 있을까?',
    insight: '잘하고 싶은 마음이 클수록\n스스로를 의심하게 되기도 해요.',
  },
  {
    id: 'cold',
    kind: 'body',
    tag: '신체적 반응',
    text: '손이 차가워...',
    cx: 419 + 260.02 / 2,
    cy: 518 + 260.03 / 2,
    rotate: 19.19,
    quote: '아직 몇 시간이나 남았는데 벌써 손이 차갑다.',
    insight: '긴장이 몸으로 먼저 찾아왔어요.\n손이 차가운 건 몸이 준비하고 있다는 신호예요.',
  },
  {
    id: 'cant-say',
    kind: 'future',
    tag: '미래상황 걱정',
    text: '말을 못꺼낼거 같아',
    cx: 284 + 288.84 / 2,
    cy: 340 + 288.83 / 2,
    rotate: -45.12,
    textWidth: 120.24,
    quote: '머리가 하얘질 것 같아.',
    insight: '아직 오지 않은 순간을 걱정하고 있지만,\n지난번에도 결국 이어서 말했었어요.',
  },
  {
    id: 'what-to-say',
    kind: 'future',
    tag: '미래상황 걱정',
    text: '무슨 말을 해야할까?',
    cx: -25 + BUBBLE_SIZE / 2,
    cy: 207 + BUBBLE_SIZE / 2,
    rotate: 0,
    quote: '어제 밤에 대본을 몇 번이나 읽었는데도 첫 마디가 생각이 안 나.',
    insight: '아직 일어나지 않은 장면을\n머릿속으로 미리 걱정하고 있어요.',
  },
]

/** 오늘 쓴 일기 (사용자가 준 원문 그대로) */
export const DIARY = {
  date: '2026.11.28 07:12',
  text: `오늘 발표 날이다. 눈 뜨자마자 하.. 떨린다. 아직 몇 시간이나 남았는데 벌써 손이 차갑다. 어제 밤에 대본을 몇 번이나 읽었는데도 첫 마디가 생각이 안 나. "안녕하세요, 저희 팀은…" 여기까지만 계속 맴돈다. 그다음이 뭐였더라. 아 근데.. 슬라이드 3장 그거 너무 글자 많지 않나? 지금 고쳐야 하나? 아니다, 이제 와서 건드리면 더 꼬일 것 같다.
내가 할 수 있을까? 앞에 서면 다들 나만 쳐다볼 텐데. 목소리 떨리는 거 티 나면 어떡하지. 말이 빨라지는 거 나도 아는데 막상 서면 조절이 안 된다.
제일 무서운 건 질문 들어오면 어떡하지? 내가 모르는 걸 물어보면 그 자리에서 얼어버릴 것 같다. 교수님이 고개 갸웃하는 것만 상상해도 숨이 막힌다.
머리가 하얘질 것 같아. 연습할 땐 잘 됐는데 실전에선 꼭 한 번씩 그런다. 근데 생각해보면 하얘져도 결국 어떻게든 이어서 말했었다. 매번 그랬다.
잘하고 싶다. 그래서 떨리는 거겠지. 대충 해도 상관없는 거였으면 이렇게까지 긴장 안 했을 거다. 이만큼 준비했으니까 떨리는 것도 당연하다.
천천히 말하자. 한 문장 끝나면 숨 한 번. 모르는 질문엔 "확인해보고 말씀드리겠습니다" 하면 된다. 완벽하지 않아도 된다.
할 수 있다. 끝나고 나면 분명 별거 아니었다고 할 거다. 일단 물 한 잔 마시고, 대본 한 번만 더 소리 내서 읽어보자.`,
}

export const getBubble = (id: string | null) => KEYWORD_BUBBLES.find((b) => b.id === id) ?? null

/** 작은 화면 숫자 = 종류별 동그라미 수 */
export function countByKind(bubbles: KeywordBubble[] = KEYWORD_BUBBLES) {
  const n: Record<KeywordKind, number> = { future: 0, body: 0, hope: 0, doubt: 0 }
  for (const b of bubbles) n[b.kind]++
  return n
}
