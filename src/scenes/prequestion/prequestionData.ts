/**
 * 사전질문 — 일기를 쓴 시점 이후 어떻게 되었는지 묻는 세 질문.
 * 컨셉은 AI 가 질문·답을 만들어 주는 것이지만, 지금은 Figma 프로토타입 그대로 고정.
 * Figma: 본체 1500:11890 / 1500:12215 / 1500:12564, 모듈 1500:6993 / 1500:7293 / 1500:7593
 */

export interface PreQuestion {
  /** 줄바꿈은 \n (Figma 줄바꿈 그대로) */
  question: string
  answers: [string, string, string]
  /** 카드 만들기 화면 구조도에 들어가는 답 요약 (answers 와 같은 순서) */
  summaries: [string, string, string]
  /** 뒤에 겹친 두 장의 기울기 (도) — 질문마다 다르다 */
  backTilt: [number, number]
}

export const PRE_QUESTIONS: PreQuestion[] = [
  {
    question: '오늘 두려웠던 발표,\n잘 마무리 되었나요?',
    answers: ['네! 잘 마무리되었어요', '아쉬움이 남아요', '아직 안끝났어요'],
    summaries: ['발표 잘 마무리', '아쉬움이 남음', '아직 진행 중'],
    backTilt: [6.74, -4.58],
  },
  {
    question: '발표 중에 가장 떨렸던\n순간은 언제였어요?',
    answers: ['머리가 하얘졌을 때', '첫 마디 꺼낼 때', '질문 받을 때'],
    summaries: ['머리가 하얘질 때', '첫 마디 꺼낼 때', '질문 받을 때'],
    backTilt: [-3.61, 3.66],
  },
  {
    question: '그 순간을 어떻게 넘겼나요?',
    answers: ['대본을 떠올렸어요', '숨 한 번 크게 쉬었어요', '실수해도 그냥 이어서 말했어요'],
    summaries: ['대본을 떠올림', '숨을 한번 크게', '실수해도 이어서'],
    backTilt: [6.53, -7.09],
  },
]

/** 답 버튼 색 (위에서부터) */
export const ANSWER_COLORS = ['#42ff78', '#ff97ca', '#fe8438'] as const

/** 구조도에서 답 점 색 (답 버튼 색에 맞춤, Figma 1500:8561) */
export const SUMMARY_DOT_COLORS = ['#25e55b', '#ff97ca', '#fdb992'] as const

/**
 * 구조도에 보여 줄 답 요약 세 줄.
 * 고른 답이 없으면(바로 이 화면으로 왔을 때) Figma 예시(발표 잘 마무리 · 첫 마디 꺼낼 때 · 숨을 한번 크게)로 채운다.
 */
export function answerSummaries(answers: (string | null)[]) {
  const figmaExample = [0, 1, 1]
  return PRE_QUESTIONS.map((q, i) => {
    const a = answers[i]
    if (a === 'voice') return { text: '말로 답했어요', color: '#8a8a8a' }
    if (a === null && i < answers.length) return { text: '건너뛰었어요', color: '#bebebe' }
    const idx = a ? q.answers.indexOf(a) : figmaExample[i]
    const k = idx >= 0 ? idx : figmaExample[i]
    return { text: q.summaries[k], color: SUMMARY_DOT_COLORS[k] }
  })
}
