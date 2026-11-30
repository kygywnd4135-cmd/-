/**
 * 손글씨 인식 — 쓴 "획"(점 좌표 목록)을 Google 손글씨 입력 엔진에 보내 글자 후보를 받는다.
 * 이미지가 아니라 획 좌표만 보내며, API 키가 필요 없고 한국어를 지원한다.
 *
 * 주의: Google 입력 도구(손글씨 입력)가 쓰는 공개 주소로, 공식 문서가 있는 API 는 아니다.
 *       프로토타입용. 인터넷 연결이 필요하다.
 */

export interface InkStroke {
  xs: number[]
  ys: number[]
  /** 획 시작부터의 시간 (ms) */
  ts: number[]
}

export interface RecognizeOptions {
  /** 쓰는 영역 크기 (획 좌표와 같은 단위) */
  width: number
  height: number
  /** 'ko' 한국어 (기본), 'en' 영어 등 */
  language?: string
  /** 이미 쓰여 있는 글 — 이어지는 글자를 더 잘 맞춘다 */
  preContext?: string
  signal?: AbortSignal
}

const ENDPOINT = 'https://inputtools.google.com/request?ime=handwriting&app=sticard&cs=1&oe=UTF-8'

const r1 = (v: number) => Math.round(v * 10) / 10

/** 후보 글자들을 가능성 높은 순서로 돌려준다 */
export async function recognizeHandwriting(strokes: InkStroke[], opts: RecognizeOptions): Promise<string[]> {
  if (strokes.length === 0) return []
  const body = {
    options: 'enable_pre_space',
    requests: [
      {
        writing_guide: { writing_area_width: Math.round(opts.width), writing_area_height: Math.round(opts.height) },
        pre_context: opts.preContext ?? '',
        max_num_results: 5,
        max_completions: 0,
        language: opts.language ?? 'ko',
        ink: strokes.map((s) => [s.xs.map(r1), s.ys.map(r1), s.ts.map(Math.round)]),
      },
    ],
  }
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: opts.signal,
  })
  if (!res.ok) throw new Error(`손글씨 인식 실패 (${res.status})`)
  const json: unknown = await res.json()
  if (!Array.isArray(json) || json[0] !== 'SUCCESS') throw new Error('손글씨 인식 실패')
  const candidates = (json as [string, [string, string[]][]])[1]?.[0]?.[1]
  return Array.isArray(candidates) ? candidates : []
}
