import { useEffect, useId, useRef, type RefObject } from 'react'

export type Mood = 'idle' | 'listening' | 'thinking' | 'speaking' | 'attentive'

interface EyeShape {
  w: number
  h: number
  rt: number // raio superior
  rb: number // raio inferior
  sep: number // distância entre os centros dos olhos
}

/** Formatos dos olhos, derivados dos ícones de referência (viewBox 80×80). */
const SHAPES: Record<Mood | 'happy', EyeShape> = {
  idle: { w: 13, h: 20, rt: 6.5, rb: 6.5, sep: 22 }, // pílulas verticais
  listening: { w: 14, h: 22, rt: 7, rb: 7, sep: 22 },
  thinking: { w: 12, h: 12, rt: 6, rb: 6, sep: 21 }, // pontinhos olhando para o balão
  speaking: { w: 18, h: 21, rt: 9, rb: 1.5, sep: 25 }, // aspas do logo
  attentive: { w: 17, h: 13, rt: 6.5, rb: 6.5, sep: 24 }, // olhar para baixo, para a lista
  happy: { w: 16, h: 8, rt: 8, rb: 0.5, sep: 23 }, // reação ao toque
}

type Spring = { x: number; v: number }
const spring = (x: number): Spring => ({ x, v: 0 })
function step(s: Spring, target: number, k: number, d: number, dt: number) {
  s.v += (k * (target - s.x) - d * s.v) * dt
  s.x += s.v * dt
}

function eyePath(cx: number, cy: number, w: number, h: number, rt: number, rb: number) {
  w = Math.max(w, 1)
  h = Math.max(h, 1)
  rt = Math.min(rt, w / 2)
  rb = Math.min(rb, w / 2)
  if (rt + rb > h) {
    const f = h / (rt + rb)
    rt *= f
    rb *= f
  }
  const x = cx - w / 2
  const y = cy - h / 2
  return [
    `M${x + rt},${y}`,
    `H${x + w - rt}`,
    `A${rt},${rt} 0 0 1 ${x + w},${y + rt}`,
    `V${y + h - rb}`,
    `A${rb},${rb} 0 0 1 ${x + w - rb},${y + h}`,
    `H${x + rb}`,
    `A${rb},${rb} 0 0 1 ${x},${y + h - rb}`,
    `V${y + rt}`,
    `A${rt},${rt} 0 0 1 ${x + rt},${y}`,
    'Z',
  ].join(' ')
}

// Posição global do ponteiro, compartilhada entre todas as instâncias do mascote.
const pointer = { x: 0, y: 0, t: -Infinity }
if (typeof window !== 'undefined') {
  const track = (e: PointerEvent) => {
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.t = performance.now()
  }
  window.addEventListener('pointermove', track, { passive: true })
  window.addEventListener('pointerdown', track, { passive: true })
}

interface MascotProps {
  mood: Mood
  size?: number
  /** Nível do microfone (0–1), usado no estado "escutando". */
  level?: RefObject<number>
  /** Mostra o balão de pensamento (estado de processamento). */
  thought?: boolean
  /** Gradiente do corpo — cada assistente tem sua cor. */
  colors?: [string, string]
  /** Rótulo acessível (nome do assistente). */
  label?: string
  className?: string
}

const DEFAULT_COLORS: [string, string] = ['#dd6a24', '#a8430c']

export function Mascot({ mood, size = 44, level, thought = false, colors = DEFAULT_COLORS, label = 'Jobsite assistant', className = '' }: MascotProps) {
  const uid = useId().replace(/:/g, '')
  const bodyRef = useRef<SVGGElement>(null)
  const leftRef = useRef<SVGPathElement>(null)
  const rightRef = useRef<SVGPathElement>(null)
  const moodRef = useRef(mood)
  const tapRef = useRef({ until: 0, impulse: 0 })

  useEffect(() => {
    if (moodRef.current !== mood) tapRef.current.impulse += 0.6 // pequeno "pulo" ao trocar de estado
    moodRef.current = mood
  }, [mood])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = {
      gx: spring(0),
      gy: spring(0),
      w: spring(SHAPES[mood].w),
      h: spring(SHAPES[mood].h),
      rt: spring(SHAPES[mood].rt),
      rb: spring(SHAPES[mood].rb),
      sep: spring(SHAPES[mood].sep),
      squash: spring(0),
      hop: spring(0),
      tilt: spring(0),
    }
    let raf = 0
    let last = performance.now()
    let nextBlink = last + 1200 + Math.random() * 2000
    let blinkStart = -1
    let doubleBlink = false
    let wander = { x: 0, y: 0, next: 0 }
    let thinkFlip = 0

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      const m = moodRef.current
      const tap = tapRef.current
      const happy = now < tap.until
      const shape = SHAPES[happy ? 'happy' : m]
      const t = now / 1000
      const lvl = level?.current ?? 0

      // ---------- Olhar ----------
      let tx = 0
      let ty = 0
      const rect = bodyRef.current?.ownerSVGElement?.getBoundingClientRect()
      const pointerActive = now - pointer.t < 3500
      let px = 0
      let py = 0
      if (rect && pointerActive) {
        const dx = pointer.x - (rect.left + rect.width / 2)
        const dy = pointer.y - (rect.top + rect.height / 2)
        const r = Math.hypot(dx, dy, 90)
        px = dx / r
        py = dy / r
      } else if (!reduced) {
        if (now > wander.next) {
          const center = Math.random() < 0.35
          wander = {
            x: center ? 0 : (Math.random() * 2 - 1) * 0.7,
            y: center ? 0 : (Math.random() * 2 - 1) * 0.5,
            next: now + 1100 + Math.random() * 2200,
          }
        }
        px = wander.x
        py = wander.y
      }

      if (m === 'idle' || happy) {
        tx = px
        ty = py
      } else if (m === 'listening') {
        tx = 0.3 + px * 0.45
        ty = -0.05 + py * 0.35
      } else if (m === 'thinking') {
        if (now > thinkFlip) thinkFlip = now + 700 + Math.random() * 900
        const phase = Math.floor(thinkFlip / 97) % 3
        tx = phase === 0 ? 0.75 : phase === 1 ? 0.35 : -0.35
        ty = -0.8
      } else if (m === 'speaking') {
        tx = px * 0.25
        ty = -0.45 + py * 0.15
      } else if (m === 'attentive') {
        tx = px * 0.35
        ty = 0.78
      }

      step(s.gx, tx, 170, 17, dt)
      step(s.gy, ty, 170, 17, dt)

      // ---------- Forma ----------
      const k = 240
      const d = 26
      step(s.w, shape.w, k, d, dt)
      step(s.h, shape.h, k, d, dt)
      step(s.rt, shape.rt, k, d, dt)
      step(s.rb, shape.rb, k, d, dt)
      step(s.sep, shape.sep, k, d, dt)

      // ---------- Piscar ----------
      if (blinkStart < 0 && now > nextBlink && !happy) {
        blinkStart = now
        doubleBlink = Math.random() < 0.2
      }
      let open = 1
      if (blinkStart >= 0) {
        const dur = 170
        const e = now - blinkStart
        if (e < dur) open = Math.abs(Math.cos((Math.PI * e) / dur))
        else if (doubleBlink && e < dur * 2.2) open = e < dur * 1.2 ? 1 : Math.abs(Math.cos((Math.PI * (e - dur * 1.2)) / dur))
        else {
          blinkStart = -1
          nextBlink = now + (m === 'thinking' ? 1800 : 2600) + Math.random() * 3200
        }
      }

      // ---------- Corpo ----------
      if (tap.impulse) {
        s.squash.v -= tap.impulse * 1.6
        s.hop.v -= tap.impulse * 55
        tap.impulse = 0
      }
      step(s.squash, m === 'listening' ? lvl * 0.08 : 0, 300, 14, dt)
      step(s.hop, 0, 260, 16, dt)
      let tiltTarget = s.gx.x * 4
      if (m === 'thinking' && !reduced) tiltTarget += Math.sin(t * 2.4) * 4
      step(s.tilt, tiltTarget, 120, 14, dt)

      const breathe = reduced ? 0 : Math.sin(t * 2.1) * 0.012
      const talk = m === 'speaking' && !happy && !reduced ? Math.abs(Math.sin(t * 11)) : 0
      const bob = m === 'speaking' && !reduced ? -Math.abs(Math.sin(t * 5.5)) * 1.6 : 0
      const sy = 1 + breathe + s.squash.x
      const sx = 1 - breathe * 0.6 - s.squash.x * 0.5

      const shiftX = s.gx.x * 1.6
      const shiftY = s.gy.x * 1.1 + s.hop.x + bob
      bodyRef.current?.setAttribute(
        'transform',
        `translate(${40 + shiftX} ${80 + shiftY}) rotate(${s.tilt.x}) scale(${sx} ${sy}) translate(-40 -80)`,
      )

      // ---------- Olhos ----------
      const lvlScale = m === 'listening' ? 1 + lvl * 0.22 : 1
      const eh = Math.max(1.8, s.h.x * open * lvlScale * (1 - talk * 0.12))
      const cx = 40 + s.gx.x * 11
      const cy = 40 + s.gy.x * 12
      const half = s.sep.x / 2
      // o olho do lado para onde se olha fica levemente maior (perspectiva)
      const persp = s.gx.x * 0.06
      leftRef.current?.setAttribute('d', eyePath(cx - half, cy, s.w.x * (1 - persp), eh * (1 - persp), s.rt.x, s.rb.x))
      rightRef.current?.setAttribute('d', eyePath(cx + half, cy, s.w.x * (1 + persp), eh * (1 + persp), s.rt.x, s.rb.x))

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const poke = () => {
    tapRef.current.until = performance.now() + 900
    tapRef.current.impulse += 1
  }

  return (
    <div className={`relative shrink-0 select-none ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="-6 -8 92 92"
        width={size * 1.15}
        height={size * 1.15}
        className="absolute cursor-pointer overflow-visible"
        style={{ left: -size * 0.075, top: -size * 0.1 }}
        onPointerDown={poke}
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={colors[0]} style={{ transition: 'stop-color 300ms' }} />
            <stop offset="1" stopColor={colors[1]} style={{ transition: 'stop-color 300ms' }} />
          </linearGradient>
          <radialGradient id={`h${uid}`} cx="0.25" cy="0.15" r="0.75">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g ref={bodyRef}>
          <path d="M22,0 H80 V58 A22,22 0 0 1 58,80 H0 V22 A22,22 0 0 1 22,0 Z" fill={`url(#g${uid})`} />
          <path d="M22,0 H80 V58 A22,22 0 0 1 58,80 H0 V22 A22,22 0 0 1 22,0 Z" fill={`url(#h${uid})`} />
          <path ref={leftRef} fill="#fff" />
          <path ref={rightRef} fill="#fff" />
        </g>
      </svg>
      {thought && <ThoughtCloud size={size} color={colors[1]} />}
    </div>
  )
}

function ThoughtCloud({ size, color }: { size: number; color: string }) {
  const s = size * 0.62
  return (
    <svg
      viewBox="0 0 50 46"
      width={s}
      height={s * 0.92}
      className="pointer-events-none absolute"
      style={{ left: size * 1.0, top: -size * 0.18 }}
      aria-hidden
    >
      <g fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round">
        <path
          className="cloud-pop"
          style={{ animationDelay: '360ms' }}
          d="M17 27c-5 0-8-3-8-7s3-7 7-7c1-5 5-8 10-8 5 0 8 3 9 7 4 0 7 3 7 7s-3 8-8 8H17z"
        />
      </g>
      <circle className="cloud-pop" style={{ animationDelay: '180ms' }} cx="10" cy="34" r="3" fill={color} />
      <circle className="cloud-pop" cx="5" cy="41" r="2.2" fill={color} />
    </svg>
  )
}
