/**
 * 이야기 카드 목록.
 *
 * 카드 그림은 Figma 에서 카드 그룹을 SVG 로 내보낸 파일을 그대로 쓴다.
 *   작은 카드(메인 로비 등): src/cards/art/<id>.svg
 *   큰 카드(이야기 소개 등): src/cards/art/large/<id>.svg
 * 파일이 없으면 CardSlot 이 임시 카드(흰 카드 + 회색 그림 자리 + 제목)를 그린다.
 */
export type CardId = 'rabbit' | 'keycap' | 'butter' | 'email' | 'moon'
export type CardSize = 'small' | 'large'

export interface CardArt {
  src: string
  /** SVG 전체 크기 (design px) — Figma 가 그림자 여백까지 포함해서 내보낸 크기 */
  size: [number, number]
  /** SVG 안에서 카드 흰 바탕의 위치 [x, y, w, h]. 이 영역이 카드 자리에 딱 맞게 놓인다 */
  card: [number, number, number, number]
}

export interface CardDef {
  id: CardId
  /** 카드 제목 (Figma 그대로, 줄바꿈 포함) */
  title: string
  /** 오른쪽 위 영문 태그 */
  tag: string
  tagColor: string
  art?: CardArt
  artLarge?: CardArt
}

/** 카드 기준 크기 (design px) — Figma 의 카드 흰 바탕 */
export const CARD_SIZE: Record<CardSize, { width: number; height: number }> = {
  small: { width: 107.15, height: 145.15 },
  large: { width: 437, height: 591.95 },
}

const smallFiles = import.meta.glob<string>('./art/*.svg', { eager: true, query: '?url', import: 'default' })
const largeFiles = import.meta.glob<string>('./art/large/*.svg', { eager: true, query: '?url', import: 'default' })

/**
 * 내보낸 SVG 안의 카드 위치 (SVG 안 흰 rect 의 x·y·width·height 값).
 * Figma 에서 카드를 다시 내보내면 그림자 여백이 바뀔 수 있으니 이 값도 확인한다.
 */
const SMALL_BOX: Record<CardId, Omit<CardArt, 'src'>> = {
  rabbit: { size: [118, 156], card: [4.925, 4.011, 107.615, 145.772] },
  keycap: { size: [116, 154], card: [4.095, 3.185, 107.155, 145.148] },
  butter: { size: [116, 154], card: [4.095, 3.185, 107.155, 145.148] },
  email: { size: [116, 154], card: [4.095, 3.185, 107.155, 145.148] },
  // Figma 프레임 끝(639px)에서 잘린 채 내보내져 있어 viewBox 를 116 으로 되돌려 둠 — 그림은 원본 그대로
  moon: { size: [116, 154], card: [4.095, 3.185, 107.155, 145.148] },
}

const LARGE_BOX: Partial<Record<CardId, Omit<CardArt, 'src'>>> = {
  rabbit: { size: [477, 632], card: [20, 16.289, 437, 591.945] },
  keycap: { size: [471, 626], card: [16.701, 12.99, 437, 591.945] },
  butter: { size: [471, 626], card: [16.701, 12.99, 437, 591.945] },
}

function artFor(files: Record<string, string>, path: string, box?: Omit<CardArt, 'src'>): CardArt | undefined {
  const src = files[path]
  return src && box ? { src, ...box } : undefined
}

const defs: Omit<CardDef, 'art' | 'artLarge'>[] = [
  { id: 'rabbit', title: '두려움에 떨었지만\n멋지게 해낸 토끼', tag: 'Rabbit', tagColor: '#18d14d' },
  { id: 'keycap', title: '영문도 모른 채\n한 대 맞은 키캡', tag: 'KeyCap', tagColor: '#ff9090' },
  { id: 'butter', title: '밤샘 마감 끝에\n침대 위에 녹아내린 버터', tag: 'Butter', tagColor: '#ffaa79' },
  { id: 'email', title: '잘못 누른 전송 버튼에\n얼굴이 빨개진 팝업창', tag: 'Email', tagColor: '#a9c4ff' },
  // Figma 에는 태그가 "Butter" 로 되어 있다 (확인 필요)
  { id: 'moon', title: '하루 종일 베게를 끌어안고\n끌어안고 쉬어간 달', tag: 'Butter', tagColor: '#ffaa79' },
]

export const CARDS = Object.fromEntries(
  defs.map((d) => [
    d.id,
    {
      ...d,
      art: artFor(smallFiles, `./art/${d.id}.svg`, SMALL_BOX[d.id]),
      artLarge: artFor(largeFiles, `./art/large/${d.id}.svg`, LARGE_BOX[d.id]),
    },
  ]),
) as Record<CardId, CardDef>
