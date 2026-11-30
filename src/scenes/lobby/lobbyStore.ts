import { create } from 'zustand'
import type { CardId } from '../../cards/cards'
import { BOARD_PIECES, PLACE_SIZE } from './boardData'

/** 메인 로비 작은 화면의 보기 — 오른쪽 위 토글로 바꾼다 */
export type LobbyMode = 'sticker' | 'card' | 'balloon'

export const LOBBY_MODES: LobbyMode[] = ['sticker', 'card', 'balloon']

/**
 * 작은 화면(모듈)에서 고른 요소 — 큰 화면(본체)을 누르면 거기에 붙는다.
 * 풍선은 고르지 않아도 글씨가 있으면 바로 붙일 수 있다 (isArmed 참고)
 */
export type LobbySelection = { kind: 'sticker'; stickerId: string; index: number } | { kind: 'card'; cardId: CardId }

/** 큰 화면에 붙인 요소 */
export type PlacedItem = {
  key: string
  /** 큰 화면 기준 중심 좌표 (design px) */
  x: number
  y: number
  /** 붙인 뒤 두 손가락으로 키운 배율 */
  scale: number
  rotate: number
} & (
  | { kind: 'sticker'; stickerId: string }
  | { kind: 'card'; cardId: CardId }
  | { kind: 'balloon'; text: string; color: string }
  /** 처음부터 본체에 붙어 있던 Figma 콜라주 조각 (boardData 의 BOARD_PIECES) */
  | { kind: 'piece'; pieceId: string }
)

/** 큰 화면을 누르면 붙일 자리 (손글씨가 글자로 바뀌기를 기다리는 중) */
interface BalloonRequest {
  x: number
  y: number
  rotate: number
}

interface LobbyState {
  mode: LobbyMode
  /** Balloon 보기에서 고른 풍선 색 */
  balloonColor: string
  /** Balloon 에 쓴 글씨 (손글씨 → 글자, 또는 키보드) */
  balloonText: string
  /** 풍선에 아직 글자로 안 바뀐 손글씨 잉크가 있다 */
  balloonInk: boolean
  /** 잉크가 있을 때 큰 화면을 눌렀으면 — 글자가 나오는 대로 여기에 붙인다 */
  balloonRequest: BalloonRequest | null
  selected: LobbySelection | null
  placed: PlacedItem[]
  /** 오늘의 이야기로 만든 스티커 — 작은 화면 스티커 목록 맨 뒤에 붙는다 */
  madeStickers: string[]
  /** 방금 만든 스티커가 있으면 로비에 들어올 때 그 칸으로 스크롤하고 골라 둔다 (한 번 쓰면 비움) */
  justMade: string | null
  /** 스티커 완성 → "스티커 붙이러 가기": 목록에 넣고, Sticker 보기에서 골라 둔다 (큰 화면을 누르면 바로 붙음) */
  addMadeSticker(stickerId: string, shelfIndex: number): void
  consumeJustMade(): void
  setMode(mode: LobbyMode): void
  setBalloonColor(color: string): void
  setBalloonText(text: string): void
  setBalloonInk(ink: boolean): void
  /** 같은 것을 다시 누르면 선택 해제 */
  toggleSelect(sel: LobbySelection): void
  clearSelection(): void
  /** 큰 화면 (x, y) 를 눌렀을 때 — 고른 요소나 글씨 쓴 풍선을 붙인다 */
  placeAt(x: number, y: number): void
  /** 붙인 요소를 옮기거나 키우거나 돌린 뒤 */
  updatePlaced(key: string, t: { x: number; y: number; scale: number; rotate: number }): void
  removePlaced(key: string): void
}

let seq = 0

const tilt = (kind: keyof typeof PLACE_SIZE.tilt) => (Math.random() * 2 - 1) * PLACE_SIZE.tilt[kind]

/** 처음 본체 — Figma 콜라주 조각들이 원래 자리에 붙어 있다 */
const INITIAL_PLACED: PlacedItem[] = BOARD_PIECES.map((p) => ({
  key: `board-${p.id}`,
  x: p.data.cx,
  y: p.data.cy,
  scale: 1,
  rotate: p.data.rotate,
  kind: 'piece',
  pieceId: p.id,
}))

/** 큰 화면을 누르면 무언가 붙는 상태인지 (고른 스티커·카드, 또는 Balloon 보기에서 글씨를 쓴 풍선) */
export function isArmed(s: Pick<LobbyState, 'selected' | 'mode' | 'balloonText' | 'balloonInk'>) {
  return s.selected !== null || (s.mode === 'balloon' && (s.balloonText.trim() !== '' || s.balloonInk))
}

/** 풍선이 붙을 준비가 됐는지 (작은 화면에서 풍선이 살짝 떠오름) */
export function isBalloonReady(s: Pick<LobbyState, 'mode' | 'balloonText'>) {
  return s.mode === 'balloon' && s.balloonText.trim() !== ''
}

function balloonItem(at: BalloonRequest, text: string, color: string): PlacedItem {
  return { key: `placed-${++seq}`, x: at.x, y: at.y, scale: 1, rotate: at.rotate, kind: 'balloon', text: text.trim(), color }
}

export function isSameSelection(a: LobbySelection | null, b: LobbySelection | null) {
  if (!a || !b || a.kind !== b.kind) return false
  if (a.kind === 'sticker' && b.kind === 'sticker') return a.index === b.index
  if (a.kind === 'card' && b.kind === 'card') return a.cardId === b.cardId
  return false
}

/** 큰 화면에서도 같은 상태를 읽을 수 있게 스토어로 둔다 */
export const useLobby = create<LobbyState>((set, get) => ({
  mode: 'sticker',
  balloonColor: '#ff4db6',
  balloonText: '',
  balloonInk: false,
  balloonRequest: null,
  selected: null,
  placed: INITIAL_PLACED,
  madeStickers: [],
  justMade: null,
  addMadeSticker: (stickerId, shelfIndex) =>
    set((s) => {
      const madeStickers = s.madeStickers.includes(stickerId) ? s.madeStickers : [...s.madeStickers, stickerId]
      const index = shelfIndex + madeStickers.indexOf(stickerId)
      return {
        madeStickers,
        justMade: stickerId,
        mode: 'sticker',
        balloonInk: false,
        balloonRequest: null,
        selected: { kind: 'sticker', stickerId, index },
      }
    }),
  consumeJustMade: () => set({ justMade: null }),
  // 보기를 바꾸면 풍선 손글씨 칸이 사라지므로 잉크·기다리던 자리도 같이 버린다
  setMode: (mode) => set({ mode, selected: null, balloonInk: false, balloonRequest: null }),
  setBalloonColor: (balloonColor) => set({ balloonColor }),
  setBalloonText: (text) =>
    set((s) => {
      // 큰 화면을 눌러 둔 채 글자를 기다리던 중이면 — 나오자마자 그 자리에 붙이고 풍선은 비운다
      if (s.balloonRequest && text.trim()) {
        return { placed: [...s.placed, balloonItem(s.balloonRequest, text, s.balloonColor)], balloonText: '', balloonRequest: null }
      }
      return { balloonText: text }
    }),
  // 잉크가 사라졌는데(인식 실패 등) 글자가 안 나왔으면 기다리던 자리는 버린다
  setBalloonInk: (balloonInk) => set(balloonInk ? { balloonInk } : { balloonInk, balloonRequest: null }),
  toggleSelect: (sel) => set((s) => ({ selected: isSameSelection(s.selected, sel) ? null : sel })),
  clearSelection: () => set({ selected: null }),
  placeAt: (x, y) => {
    const s = get()
    const base = () => ({ key: `placed-${++seq}`, x, y, scale: 1 })
    if (s.selected?.kind === 'sticker') {
      const item: PlacedItem = { ...base(), rotate: tilt('sticker'), kind: 'sticker', stickerId: s.selected.stickerId }
      set({ placed: [...s.placed, item], selected: null })
    } else if (s.selected?.kind === 'card') {
      const item: PlacedItem = { ...base(), rotate: tilt('card'), kind: 'card', cardId: s.selected.cardId }
      set({ placed: [...s.placed, item], selected: null })
    } else if (s.mode === 'balloon') {
      const at = { x, y, rotate: tilt('balloon') }
      // 손글씨가 아직 글자로 안 바뀌었으면 기다렸다가 붙인다 (BalloonInput 이 바로 인식시킴)
      if (s.balloonInk) set({ balloonRequest: at })
      // 글씨가 있으면 바로 붙이고, 풍선은 다음 글씨를 위해 비운다
      else if (s.balloonText.trim()) set({ placed: [...s.placed, balloonItem(at, s.balloonText, s.balloonColor)], balloonText: '' })
    }
  },
  updatePlaced: (key, t) =>
    set((s) => ({ placed: s.placed.map((p) => (p.key === key ? { ...p, ...t } : p)) })),
  removePlaced: (key) => set((s) => ({ placed: s.placed.filter((p) => p.key !== key) })),
}))
