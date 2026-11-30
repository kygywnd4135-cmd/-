import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HandwritingPad, type HandwritingPadHandle } from '../../components/HandwritingPad'
import { useLobby } from './lobbyStore'
import styles from './LobbySmall.module.css'

/** 풍선 크기·글줄 높이 (design px) */
const BALLOON_W = 334
const BALLOON_H = 98
const LINE_H = 24
const MAX_LENGTH = 30

/**
 * 풍선 글씨 칸.
 * - 손가락·Apple Pencil·마우스로 풍선 위에 쓰면, 잠깐 멈췄을 때 글자로 바뀌어 이어 붙는다
 * - 그리지 않고 짧게 누르면 키보드 (고치기·직접 입력), 맥에서는 클릭 후 타이핑
 * - 글씨가 있으면 큰 화면을 누르는 자리에 말풍선이 붙는다. 잉크가 아직 글자로 안 바뀌었으면 바로 인식시켜서 붙인다
 */
export function BalloonInput({ light }: { light: boolean }) {
  const text = useLobby((s) => s.balloonText)
  const setText = useLobby((s) => s.setBalloonText)
  const setInk = useLobby((s) => s.setBalloonInk)
  const request = useLobby((s) => s.balloonRequest)
  const ref = useRef<HTMLTextAreaElement>(null)
  const pad = useRef<HandwritingPadHandle>(null)
  const [focused, setFocused] = useState(false)
  const [writing, setWriting] = useState(false)

  // 큰 화면을 눌렀는데 잉크가 아직 글자로 안 바뀌었으면 — 기다리지 말고 지금 인식
  useEffect(() => {
    if (request) pad.current?.flush()
  }, [request])

  // 풍선 칸이 사라지면 남은 잉크도 없는 것
  useEffect(() => () => setInk(false), [setInk])

  // 글 줄 수에 맞춰 위 여백을 바꿔 세로 가운데 정렬 (textarea 는 스스로 가운데 정렬이 안 됨)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.paddingTop = '0px'
    el.style.height = '0px'
    const lines = Math.max(1, Math.round(el.scrollHeight / LINE_H))
    el.style.height = ''
    el.style.paddingTop = `${Math.max(0, (BALLOON_H - lines * LINE_H) / 2)}px`
  }, [text])

  const append = (recognized: string) => {
    const current = useLobby.getState().balloonText
    setText((current + recognized).replace(/^\s+/, '').slice(0, MAX_LENGTH))
  }

  return (
    <>
      {!text && !focused && !writing && (
        <span className={styles.balloonText} data-light={light || undefined}>
          글씨 작성
        </span>
      )}
      <textarea
        ref={ref}
        className={styles.balloonInput}
        data-light={light || undefined}
        value={text}
        rows={1}
        maxLength={MAX_LENGTH}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="done"
        aria-label="풍선 글씨 작성"
        onChange={(e) => setText(e.target.value.replace(/\n/g, ' '))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          // 줄바꿈 대신 입력 끝내기
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault()
            e.currentTarget.blur()
          }
        }}
      />
      {/* 손글씨 칸 — 글자 칸 위에 겹쳐 둔다 */}
      <HandwritingPad
        ref={pad}
        className={styles.balloonPad}
        width={BALLOON_W}
        height={BALLOON_H}
        preContext={text}
        inkColor={light ? 'rgba(0, 0, 0, 0.75)' : 'rgba(0, 0, 0, 0.6)'}
        onText={append}
        // 짧게 누르면 키보드로 쓰기·고치기 (붙이기는 큰 화면을 누르면 바로 됨)
        onTap={() => ref.current?.focus()}
        onLongPress={() => ref.current?.focus()}
        onWritingChange={(w) => {
          setWriting(w)
          setInk(w)
          // 쓰기 시작하면 키보드는 닫는다
          if (w && document.activeElement === ref.current) ref.current?.blur()
        }}
      />
    </>
  )
}
