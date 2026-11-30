import { useLayoutEffect, useRef } from 'react'
import Matter from 'matter-js'

/** 큰 화면 크기 (design px) */
const W = 639
const H = 750

export const FALL = {
  /** 처음 오와 열을 맞춰 보여 주는 시간 (ms) — 그다음 떨어진다 */
  holdMs: 650,
  /** 중력 (matter-js 기본 1) */
  gravity: 1.6,
  /** 튀는 정도 0~1 */
  restitution: 0.25,
  friction: 0.12,
  frictionAir: 0.012,
  /** 떨어질 때 옆으로 살짝 미는 세기 — 0 이면 줄 맞춘 그대로 쌓여 버린다 */
  nudge: 5,
  /** 글씨가 읽히도록 최대 기울기 (도) */
  maxTiltDeg: 45,
  /** 옆 벽을 화면 밖으로 이만큼 — Figma 처럼 동그라미가 화면 가장자리에 걸칠 수 있게 (0 이면 줄 맞춘 채 꽉 끼어 버림) */
  sideOverhang: 70,
  /** 잡았을 때 손가락을 따라오는 세기 (0~1, 높을수록 딱 붙어 따라옴) */
  grabStiffness: 0.25,
  /** 놓을 때 최대 속도 (px / 1/60초) */
  maxThrow: 45,
  /** 어떤 경우에도 넘지 않는 속도 — 벽·바닥을 뚫고 빠지지 않게 */
  maxSpeed: 60,
  /** 처음 줄 맞춤: 열 수, 첫 줄 중심 y, 줄 간격 */
  columns: 3,
  firstRowY: 200,
  rowGap: 212,
}

/** 물리 한 걸음 (ms) — 항상 이 길이로만 계산 */
const STEP = 1000 / 120

export interface Falling {
  /** 동그라미 DOM — 위치·회전은 여기서 매 프레임 직접 바꾼다 (React 다시 그리기 없음) */
  setRef: (i: number) => (el: HTMLElement | null) => void
  /** 손가락(포인터)으로 i 번째 동그라미를 잡기 — p 는 큰 화면 좌표 (design px) */
  grab: (i: number, pointerId: number, p: { x: number; y: number }) => void
  move: (pointerId: number, p: { x: number; y: number }) => void
  /** 놓으면 그 속도 그대로 던져지고 다시 떨어진다 */
  release: (pointerId: number) => void
}

/** 처음 줄 맞춘 자리 (중심 좌표) */
export function gridSlot(i: number, size: number) {
  const { columns, firstRowY, rowGap } = FALL
  const gap = (W - columns * size) / (columns + 1)
  const col = i % columns
  const row = Math.floor(i / columns)
  return { x: gap + size / 2 + col * (size + gap), y: firstRowY + row * rowGap }
}

/** 마지막으로 멈춘 자리 — 상세 화면에 다녀왔을 때 그대로 이어서 보여 준다 */
let snapshot: { x: number; y: number; angle: number }[] | null = null

interface Sim {
  grab: Falling['grab']
  move: Falling['move']
  release: Falling['release']
}

/**
 * 동그라미들이 오와 열을 맞춰 나타났다가, 잠시 뒤 중력으로 아래로 떨어져 쌓인다.
 * 서로 부딪히며 구르지만 최대 ±45° 까지만 기운다 (글씨가 뒤집히지 않게).
 * 손가락으로 잡아 끌어 올렸다 놓으면 다시 떨어진다 (휙 던지면 던진 대로). 여러 손가락으로 동시에 잡을 수 있다.
 * 화면에 들어올 때마다 다시 시작한다.
 */
export function useFallingBubbles(count: number, size: number, resume = false): Falling {
  const els = useRef<(HTMLElement | null)[]>([])
  const sim = useRef<Sim | null>(null)

  // 그리기 전에 자리를 잡아 두어야 이어서 보여 줄 때 줄 맞춤 자리가 한 번 깜빡이지 않는다
  useLayoutEffect(() => {
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter
    const engine = Engine.create({ enableSleeping: true })
    engine.gravity.y = FALL.gravity

    const r = size / 2
    const from = resume && snapshot?.length === count ? snapshot : null
    const bodies = Array.from({ length: count }, (_, i) => {
      const p = from?.[i] ?? gridSlot(i, size)
      return Bodies.circle(p.x, p.y, r, {
        angle: from?.[i].angle ?? 0,
        restitution: FALL.restitution,
        friction: FALL.friction,
        frictionAir: FALL.frictionAir,
        density: 0.002,
        sleepThreshold: 40,
      })
    })
    const wall = { isStatic: true, friction: 0.5, restitution: 0.1 }
    const t = 200
    Composite.add(engine.world, [
      ...bodies,
      Bodies.rectangle(W / 2, H + t / 2, W * 3, t, wall), // 바닥
      Bodies.rectangle(W / 2, -t / 2, W * 3, t, wall), // 천장 (화면 위 끝) — 던져도 화면 밖으로 날아가지 않게
      Bodies.rectangle(-FALL.sideOverhang - t / 2, H / 2, t, H + 2 * t, wall), // 왼쪽 벽 (화면 밖)
      Bodies.rectangle(W + FALL.sideOverhang + t / 2, H / 2, t, H + 2 * t, wall), // 오른쪽 벽 (화면 밖)
    ])

    const maxA = (FALL.maxTiltDeg * Math.PI) / 180
    /** 동그라미 중심이 갈 수 있는 범위 (천장·옆 벽 안쪽) */
    const minX = -FALL.sideOverhang + r
    const maxX = W + FALL.sideOverhang - r
    const minY = r
    const maxY = H - r
    const draw = () => {
      bodies.forEach((b, i) => {
        const el = els.current[i]
        if (!el) return
        el.style.transform = `translate(${b.position.x - r}px, ${b.position.y - r}px) rotate(${b.angle}rad)`
      })
    }
    draw()

    /** 손가락마다 잡은 동그라미를 끌어당기는 스프링 */
    const holds = new Map<number, Matter.Constraint>()

    let raf = 0
    let last = 0
    /** 아직 계산 안 한 시간 (ms) — 항상 같은 길이(STEP)로만 계산하고 남는 시간은 다음 프레임으로 넘긴다 */
    let acc = 0
    let running = false
    // 이어서 보여 줄 때는 줄 맞춤·흔들기 없이 멈춘 그대로
    let started = !!from
    const kickOff = () => {
      if (started) return
      started = true
      // 줄 맞춘 채 똑같이 떨어지면 그대로 쌓이니, 아주 조금씩 흔들어 자연스럽게 구르게
      bodies.forEach((b) => {
        Body.setVelocity(b, { x: (Math.random() - 0.5) * FALL.nudge, y: 0 })
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.03)
      })
    }
    const step = (now: number) => {
      // 물리는 항상 같은 길이(1/120초)로만 계산한다.
      // 프레임 간격이 들쭉날쭉한 기기(아이패드 120Hz·Safari)에서 남는 짧은 시간을 따로 계산하면
      // matter-js 가 속도를 수십~수백 배로 잘못 키워 동그라미가 튀어 사라진다 — 남는 시간은 다음 프레임으로 넘긴다.
      // (탭이 잠깐 멈췄다 돌아와도 한 번에 크게 뛰지 않게 최대 100ms 까지만)
      acc = Math.min(acc + Math.max(0, now - last), 100)
      last = now
      while (acc >= STEP) {
        Engine.update(engine, STEP)
        acc -= STEP
        for (const b of bodies) {
          // 벽 안쪽에 딱 가둔다 — 손가락 스프링·센 던지기로 벽에 파고들어도 튕겨 나가지 않게
          const { x, y } = b.position
          const cx = Math.max(minX, Math.min(maxX, x))
          const cy = Math.max(minY, Math.min(maxY, y))
          if (cx !== x || cy !== y) {
            Body.setPosition(b, { x: cx, y: cy })
            Body.setVelocity(b, {
              x: cx !== x ? -b.velocity.x * FALL.restitution : b.velocity.x,
              y: cy !== y ? -b.velocity.y * FALL.restitution : b.velocity.y,
            })
          }
          const sp = Math.hypot(b.velocity.x, b.velocity.y)
          if (sp > FALL.maxSpeed) Body.setVelocity(b, { x: (b.velocity.x / sp) * FALL.maxSpeed, y: (b.velocity.y / sp) * FALL.maxSpeed })
          if (b.angle > maxA || b.angle < -maxA) {
            Body.setAngle(b, Math.max(-maxA, Math.min(maxA, b.angle)))
            Body.setAngularVelocity(b, 0)
          }
        }
      }
      draw()
      // 아무도 안 잡고 있고 다 멈추면 계산도 멈춘다
      if (holds.size === 0 && bodies.every((b) => b.isSleeping)) {
        running = false
        return
      }
      raf = requestAnimationFrame(step)
    }
    const run = () => {
      kickOff()
      if (running) return
      running = true
      last = performance.now()
      acc = 0
      raf = requestAnimationFrame(step)
    }
    // 이어서 보여 줄 때는 바로 계산을 이어 간다 (떠나기 직전 움직이던 것이 마저 내려앉도록)
    const timer = window.setTimeout(run, from ? 0 : FALL.holdMs)

    sim.current = {
      grab(i, pointerId, p) {
        const b = bodies[i]
        if (!b || holds.has(pointerId)) return
        window.clearTimeout(timer)
        // 잡은 자리(동그라미 안 어디든)를 손가락에 붙인다 — 회전한 상태 기준으로 바꿔 둔다
        const dx = p.x - b.position.x
        const dy = p.y - b.position.y
        const c = Math.cos(-b.angle)
        const s = Math.sin(-b.angle)
        const c0 = Constraint.create({
          pointA: { x: p.x, y: p.y },
          bodyB: b,
          pointB: { x: dx * c - dy * s, y: dx * s + dy * c },
          stiffness: FALL.grabStiffness,
          damping: 0.1,
          length: 0,
        })
        holds.set(pointerId, c0)
        Composite.add(engine.world, c0)
        bodies.forEach((o) => Sleeping.set(o, false))
        // 잡은 것은 맨 위로 보이게
        const el = els.current[i]
        if (el) el.style.zIndex = String(++zTop)
        run()
      },
      move(pointerId, p) {
        const c0 = holds.get(pointerId)
        if (!c0) return
        // 손가락이 화면 밖으로 나가도 동그라미는 벽 안쪽까지만 끌려온다 (벽을 뚫고 빠지지 않게)
        c0.pointA.x = Math.max(-FALL.sideOverhang, Math.min(W + FALL.sideOverhang, p.x))
        c0.pointA.y = Math.max(0, Math.min(H, p.y))
      },
      release(pointerId) {
        const c0 = holds.get(pointerId)
        if (!c0) return
        holds.delete(pointerId)
        Composite.remove(engine.world, c0)
        const b = c0.bodyB
        if (b) {
          // 너무 세게 던지면 벽을 뚫을 수 있어 속도만 살짝 제한
          const v = b.velocity
          const sp = Math.hypot(v.x, v.y)
          if (sp > FALL.maxThrow) Body.setVelocity(b, { x: (v.x / sp) * FALL.maxThrow, y: (v.y / sp) * FALL.maxThrow })
        }
        bodies.forEach((o) => Sleeping.set(o, false))
        run()
      },
    }
    let zTop = 1

    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      snapshot = bodies.map((b) => ({ x: b.position.x, y: b.position.y, angle: b.angle }))
      sim.current = null
      Engine.clear(engine)
    }
    // resume 은 처음 그릴 때 한 번만 본다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, size])

  return {
    setRef: (i) => (el) => (els.current[i] = el),
    grab: (i, id, p) => sim.current?.grab(i, id, p),
    move: (id, p) => sim.current?.move(id, p),
    release: (id) => sim.current?.release(id),
  }
}
