import { motionValue } from 'motion/react'

/**
 * 카드 만들기 진행률 0 → 1. 큰 화면(점 카드·퍼센트)이 올리고, 작은 화면(구조도)이 따라 그려진다.
 * 화면 사이에 함께 쓰려고 모듈 하나에 둔다.
 */
export const cardProgress = motionValue(0)

export const CARD_MAKING = {
  /** 0% → 100% 걸리는 시간 (초) */
  duration: 5.5,
  /** 100% 가 된 뒤 다음 화면으로 넘어가기까지 (ms) */
  holdMs: 700,
}

/** 카드가 뒤집혀 앞면이 나온 정도 0 → 1 — 작은 화면 별 카드가 토끼 얼굴로 바뀐다 */
export const cardReveal = motionValue(0)

/**
 * 오늘의 나 카드가 작은 화면으로 올라간 정도 0 → 1.
 * 큰 화면에서 이야기(흰 화면)로 스크롤하면 카드가 위로 올라가고, 작은 화면은 구조도 대신 가로 카드가 된다.
 */
export const cardDocked = motionValue(0)

/** 몇 px 스크롤하면 카드가 올라가는지 / 다시 내려오는지 (흔들리지 않게 간격을 둠) */
export const DOCK_AT = { up: 140, down: 70 }
