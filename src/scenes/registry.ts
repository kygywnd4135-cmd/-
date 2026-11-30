import { DEFAULT_SCENE, SCENE_IDS, type SceneId } from '../flow/sceneIds'
import { PlaceholderMain, PlaceholderSmall } from './_placeholder/Placeholder'
import { CalendarMain } from './calendar/CalendarMain'
import { CalendarSmall } from './calendar/CalendarSmall'
import { LobbyMain } from './lobby/LobbyMain'
import { LobbySmall } from './lobby/LobbySmall'
import { PrequestionMain } from './prequestion/PrequestionMain'
import { StickerLoadingMain } from './sticker/StickerLoadingMain'
import { StickerResultMain } from './sticker/StickerResultMain'
import { StickerResultSmall } from './sticker/StickerResultSmall'
import { TalkMain } from './sticker/TalkMain'
import { TalkSmall } from './sticker/TalkSmall'
import { PrequestionSmall } from './prequestion/PrequestionSmall'
import { CardRevealMain } from './cardmaking/CardRevealMain'
import { CardMakingMain } from './cardmaking/CardMakingMain'
import { CardMakingSmall } from './cardmaking/CardMakingSmall'
import { KeywordDetailMain } from './keywords/KeywordDetailMain'
import { KeywordDetailSmall } from './keywords/KeywordDetailSmall'
import { KeywordsMain } from './keywords/KeywordsMain'
import { KeywordsSmall } from './keywords/KeywordsSmall'
import { TouchLabMain, TouchLabSmall } from './touch-lab/TouchLab'
import type { SceneDef } from './types'

const placeholder = { Small: PlaceholderSmall, Main: PlaceholderMain }

/**
 * 전체 화면 목록.
 * 화면을 구현할 때는 placeholder 를 실제 컴포넌트로 바꿔 끼운다.
 *   예) { ..., Small: LobbySmall, Main: LobbyMain }
 *
 * Figma 노드 ID: 1500:* 는 최신. 1483:* 는 Figma 정리 전 ID 라 해당 화면을 만들 때 새로 찾아 바꾼다.
 */
export const SCENES: SceneDef[] = [
  // ── Sticker ─────────────────────────────────────────
  {
    id: 'lobby',
    title: '메인 로비',
    section: 'sticker',
    // 작은 화면 3종: Sticker 1500:5961 / Card 1500:17547 / Balloon 1500:18020, 토글 1500:17457
    figma: { small: '1500:5961', main: '1500:9782' },
    next: 'calendar',
    Small: LobbySmall,
    Main: LobbyMain,
  },
  {
    id: 'calendar',
    title: '달력뷰',
    section: 'sticker',
    figma: { small: '1500:6327', main: '1500:11731' },
    next: 'keywords',
    Small: CalendarSmall,
    Main: CalendarMain,
  },

  // ── Today's Keyword ─────────────────────────────────
  {
    id: 'keywords',
    title: '오늘의 키워드 정리',
    section: 'keyword',
    figma: { small: '1500:6662', main: '1500:13254' },
    next: 'keyword-detail',
    Small: KeywordsSmall,
    Main: KeywordsMain,
  },
  {
    id: 'keyword-detail',
    title: '오늘의 키워드 정리 – 확대',
    section: 'keyword',
    figma: { small: '1500:9485', main: '1500:13623' },
    next: 'prequestion',
    Small: KeywordDetailSmall,
    Main: KeywordDetailMain,
  },

  // ── Today's Episode ─────────────────────────────────
  {
    id: 'prequestion',
    title: '사전질문',
    section: 'episode',
    // 질문 3개를 한 화면 안에서 넘긴다: 본체 1500:11890 / 12215 / 12564, 모듈 1500:6993 / 7293 / 7593
    figma: { small: '1500:6993', main: '1500:11890' },
    next: 'prequestion-done',
    Small: PrequestionSmall,
    Main: PrequestionMain,
  },
  {
    id: 'prequestion-done',
    title: '카드 만드는 중',
    section: 'episode',
    // 구조도(키워드 → 답 요약 → 카드) + 점 카드 0 → 100%
    figma: { small: '1500:8561', main: '1500:16454' },
    next: 'prequestion-done-2',
    Small: CardMakingSmall,
    Main: CardMakingMain,
  },
  {
    id: 'prequestion-done-2',
    title: '카드 뒷면 (뒤집어보세요)',
    section: 'episode',
    // 카드 뒷면 ("카드를 뒤집어보세요" / click!) → 누르면 그 자리에서 뒤집혀 앞면(이야기 소개 1500:15748)까지.
    // 작은 화면은 구조도 그대로 (별 카드가 토끼 얼굴로 바뀜)
    figma: { main: '1500:12913' },
    next: 'card-flip',
    Main: CardRevealMain,
  },
  {
    id: 'card-flip',
    title: '카드 뒤집기',
    section: 'episode',
    figma: { small: '1483:15920', main: '1483:20523' },
    next: 'story-intro',
    ...placeholder,
  },
  {
    id: 'story-intro',
    title: '이야기 소개',
    section: 'episode',
    figma: { small: '1483:15625', main: '1483:23677' },
    next: 'story-news',
    ...placeholder,
  },
  {
    id: 'story-news',
    title: '이야기 뉴스',
    section: 'episode',
    figma: { small: '1483:16223', main: '1483:21556' },
    next: 'story-voice',
    ...placeholder,
  },
  {
    id: 'story-voice',
    title: '이야기 – 음성 답하기',
    section: 'episode',
    figma: { small: '1483:16518', main: '1483:21877' },
    next: 'sticker-making',
    ...placeholder,
  },
  {
    id: 'sticker-making',
    title: '주인공에게 말 걸기',
    section: 'episode',
    // 이야기 4컷을 보며 주인공에게 하고 싶은 말 → 그 말에 따라 스티커 모양이 달라진다
    figma: { small: '1500:8890', main: '1500:13948' },
    next: 'sticker-loading',
    Small: TalkSmall,
    Main: TalkMain,
  },
  {
    id: 'sticker-loading',
    title: '스티커 만드는 중',
    section: 'episode',
    // 점 카드 0 → 100% (작은 화면은 이야기 4컷 그대로)
    figma: { main: '1500:14646' },
    next: 'sticker-result',
    Main: StickerLoadingMain,
  },
  {
    id: 'sticker-result',
    title: '오늘의 스티커',
    section: 'episode',
    // 오늘의 스티커 완성 — 스티커가 작았다가 통통 커짐, "스티커 붙이러 가기" → 메인 로비
    figma: { small: '1500:9189', main: '1500:14324' },
    next: 'lobby',
    Small: StickerResultSmall,
    Main: StickerResultMain,
  },

  // ── 개발용 ──────────────────────────────────────────
  {
    id: 'touch-lab',
    title: '터치 실험실',
    section: 'dev',
    figma: {},
    Small: TouchLabSmall,
    Main: TouchLabMain,
  },
]

const byId = new Map(SCENES.map((s) => [s.id, s]))

if (import.meta.env.DEV) {
  const missing = SCENE_IDS.filter((id) => !byId.has(id))
  if (missing.length) console.warn('[scenes] registry 에 없는 화면:', missing)
}

export function getScene(id: SceneId): SceneDef {
  return byId.get(id) ?? byId.get(DEFAULT_SCENE)!
}

/**
 * 작은 화면에 보여 줄 씬을 찾는다.
 * 현재 씬에 Small 이 없으면 지나온 화면 중 가장 최근의 Small 을 쓰고,
 * 그것도 없으면(주소로 바로 들어온 경우) Figma 순서상 앞쪽 화면의 Small 을 쓴다.
 */
export function resolveSmallScene(history: SceneId[]): SceneDef {
  for (let i = history.length - 1; i >= 0; i--) {
    const def = getScene(history[i])
    if (def.Small) return def
  }
  const idx = SCENES.findIndex((s) => s.id === history[history.length - 1])
  for (let i = idx; i >= 0; i--) {
    if (SCENES[i].Small) return SCENES[i]
  }
  return SCENES[0]
}
