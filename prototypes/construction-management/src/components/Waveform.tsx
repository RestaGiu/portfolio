import { useEffect, useRef, type RefObject } from 'react'

const BARS = 64
const GAP = 3.2
const MAX_H = 46
const MIN_H = 1.6

/** Visualização do áudio real captado pelo microfone (AnalyserNode). */
export function Waveform({ analyser, active }: { analyser: RefObject<AnalyserNode | null>; active: boolean }) {
  const refs = useRef<(SVGRectElement | null)[]>([])
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const jitter = Array.from({ length: BARS }, () => 0.55 + Math.random() * 0.45)
    const heights = new Float32Array(BARS).fill(MIN_H)
    let data = new Uint8Array(128)
    let raf = 0
    const center = (BARS - 1) / 2

    const frame = (now: number) => {
      const node = analyser.current
      if (node && activeRef.current) {
        if (data.length !== node.frequencyBinCount) data = new Uint8Array(node.frequencyBinCount)
        node.getByteFrequencyData(data)
      } else data.fill(0)

      for (let i = 0; i < BARS; i++) {
        const dist = Math.abs(i - center) / center
        const envelope = Math.exp(-dist * dist * 2.6)
        const bin = Math.floor(2 + dist * 38 + (i % 3))
        const v = data[bin] / 255
        const idle = activeRef.current ? (Math.sin(now / 260 + i * 0.6) + 1) * 1.6 * envelope : 0
        const target = MIN_H + Math.min(1, v * 1.5 * jitter[i]) * envelope * (MAX_H - MIN_H) + idle
        heights[i] += (target - heights[i]) * (target > heights[i] ? 0.55 : 0.18)
        const h = heights[i]
        const el = refs.current[i]
        if (el) {
          el.setAttribute('y', String((MAX_H - h) / 2))
          el.setAttribute('height', String(h))
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [analyser])

  return (
    <svg viewBox={`0 0 ${BARS * GAP} ${MAX_H}`} className="h-[46px] w-full" preserveAspectRatio="none" aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <rect
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          x={i * GAP + (GAP - 1.4) / 2}
          width={1.4}
          rx={0.7}
          y={(MAX_H - MIN_H) / 2}
          height={MIN_H}
          className="fill-brand-800"
        />
      ))}
    </svg>
  )
}
