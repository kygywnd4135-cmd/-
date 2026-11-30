import { useEffect, useRef, useState } from 'react'

/** Figma 예시 문장 — 음성 인식이 안 되는 곳에서는 이 문장이 받아 적히는 것처럼 보여 준다 */
export const DEMO_SENTENCE = '언제나처럼 무서워도 천천히 하나씩 해보는거야!'

interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function createRecognition(): SpeechRecognitionLike | null {
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  return Ctor ? new Ctor() : null
}

/**
 * 말하면 받아 적기 (한국어).
 * - 아이패드 Safari·크롬은 브라우저 음성 인식을 쓴다 (처음 한 번 마이크 허용 필요, 인터넷 필요)
 * - 음성 인식이 없거나 허용하지 않으면 예시 문장이 한 글자씩 적히는 연출로 대신한다 (시연이 멈추지 않게)
 */
export function useSpeech() {
  const [listening, setListening] = useState(false)
  const [text, setText] = useState('')
  const [demo, setDemo] = useState(false)
  const rec = useRef<SpeechRecognitionLike | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const finalText = useRef('')

  const stopDemo = () => window.clearInterval(timer.current)

  const runDemo = () => {
    setDemo(true)
    stopDemo()
    let i = 0
    setText('')
    timer.current = window.setInterval(() => {
      i++
      setText(DEMO_SENTENCE.slice(0, i))
      if (i >= DEMO_SENTENCE.length) stopDemo()
    }, 85)
  }

  const start = () => {
    finalText.current = ''
    setText('')
    setListening(true)
    const r = createRecognition()
    if (!r) {
      runDemo()
      return
    }
    setDemo(false)
    rec.current = r
    r.lang = 'ko-KR'
    r.continuous = true
    r.interimResults = true
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) finalText.current += res[0].transcript
        else interim += res[0].transcript
      }
      setText((finalText.current + interim).trim())
    }
    r.onerror = (e) => {
      // 마이크를 허용하지 않았거나 인식 서비스를 못 쓰면 연출로 대신
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'network' || e.error === 'audio-capture') {
        rec.current = null
        runDemo()
      }
    }
    r.onend = () => {
      // 말이 잠깐 끊겨도 듣고 있는 동안은 다시 켠다 (Safari 는 금방 끝나 버림)
      if (rec.current === r) {
        try {
          r.start()
        } catch {
          /* 이미 다시 시작됨 */
        }
      }
    }
    try {
      r.start()
    } catch {
      rec.current = null
      runDemo()
    }
  }

  /** 그만 듣기 — 지금까지 받아 적은 말을 돌려준다 */
  const stop = (): string => {
    const r = rec.current
    rec.current = null
    r?.stop()
    stopDemo()
    setListening(false)
    // 연출 중이면 문장을 끝까지 채워서 돌려준다
    if (demo) {
      setText(DEMO_SENTENCE)
      return DEMO_SENTENCE
    }
    return text
  }

  useEffect(
    () => () => {
      const r = rec.current
      rec.current = null
      r?.abort()
      window.clearInterval(timer.current)
    },
    [],
  )

  return { listening, text, demo, start, stop }
}
