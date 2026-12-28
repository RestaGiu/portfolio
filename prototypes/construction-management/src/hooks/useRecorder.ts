import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Gravação REAL de áudio via MediaRecorder.
 * O áudio fica apenas no navegador (object URL) — não é enviado nem transcrito.
 */
export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'paused' | 'denied' | 'unsupported' | 'error'
export type RecorderStartResult =
  | { ok: true }
  | { ok: false; reason: Extract<RecorderStatus, 'denied' | 'unsupported' | 'error'> | 'cancelled' }

export interface Recording {
  url: string
  duration: number
}

export const MAX_RECORDING_SECONDS = 60

export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [elapsed, setElapsed] = useState(0)
  const level = useRef(0)
  const analyser = useRef<AnalyserNode | null>(null)

  const media = useRef<{
    stream: MediaStream
    recorder: MediaRecorder
    ctx: AudioContext
    chunks: Blob[]
    raf: number
    timer: number
    startedAt: number
    accumulated: number
  } | null>(null)
  const onDone = useRef<((r: Recording | null) => void) | null>(null)

  const teardown = useCallback(() => {
    const m = media.current
    if (!m) return
    cancelAnimationFrame(m.raf)
    clearInterval(m.timer)
    m.stream.getTracks().forEach((t) => t.stop())
    m.ctx.close().catch(() => {})
    media.current = null
    analyser.current = null
    level.current = 0
  }, [])

  const seconds = () => {
    const m = media.current
    if (!m) return 0
    return m.accumulated + (m.recorder.state === 'recording' ? (performance.now() - m.startedAt) / 1000 : 0)
  }

  const finish = useCallback(
    (keep: boolean) =>
      new Promise<Recording | null>((resolve) => {
        const m = media.current
        if (!m) return resolve(null)
        const duration = seconds()
        onDone.current = resolve
        m.recorder.onstop = () => {
          const blob = new Blob(m.chunks, { type: m.recorder.mimeType || 'audio/webm' })
          teardown()
          setStatus('idle')
          setElapsed(0)
          const cb = onDone.current
          onDone.current = null
          cb?.(keep && blob.size > 0 ? { url: URL.createObjectURL(blob), duration } : null)
        }
        if (m.recorder.state !== 'inactive') m.recorder.stop()
        else m.recorder.onstop?.(new Event('stop'))
      }),
    [teardown],
  )

  /** Muda a cada início ou cancelamento: descarta uma permissão concedida tarde demais. */
  const attempt = useRef(0)

  const start = useCallback(async () => {
    const mine = ++attempt.current
    if (media.current) return { ok: true } as const
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('unsupported')
      return { ok: false, reason: 'unsupported' } as const
    }
    setStatus('requesting')
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch (err) {
      if (mine !== attempt.current) return { ok: false, reason: 'cancelled' } as const
      const reason = (err as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'error'
      setStatus(reason)
      return { ok: false, reason } as const
    }
    if (mine !== attempt.current) {
      stream.getTracks().forEach((t) => t.stop())
      return { ok: false, reason: 'cancelled' } as const
    }
    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported?.(t))
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    const ctx = new AudioContext()
    const node = ctx.createAnalyser()
    node.fftSize = 256
    node.smoothingTimeConstant = 0.75
    ctx.createMediaStreamSource(stream).connect(node)
    analyser.current = node

    const chunks: Blob[] = []
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    recorder.start(250)

    const buf = new Uint8Array(node.fftSize)
    const tick = () => {
      node.getByteTimeDomainData(buf)
      let sum = 0
      for (const v of buf) sum += ((v - 128) / 128) ** 2
      const rms = Math.sqrt(sum / buf.length)
      level.current = level.current * 0.6 + Math.min(1, rms * 5) * 0.4
      if (media.current) media.current.raf = requestAnimationFrame(tick)
    }

    media.current = {
      stream,
      recorder,
      ctx,
      chunks,
      raf: requestAnimationFrame(tick),
      timer: window.setInterval(() => setElapsed(seconds()), 250),
      startedAt: performance.now(),
      accumulated: 0,
    }
    setElapsed(0)
    setStatus('recording')
    return { ok: true } as const
  }, [])

  const pause = useCallback(() => {
    const m = media.current
    if (!m || m.recorder.state !== 'recording') return
    m.accumulated = seconds()
    m.recorder.pause()
    level.current = 0
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    const m = media.current
    if (!m || m.recorder.state !== 'paused') return
    m.startedAt = performance.now()
    m.recorder.resume()
    setStatus('recording')
  }, [])

  const stop = useCallback(() => finish(true), [finish])
  const cancel = useCallback(() => {
    attempt.current++
    if (!media.current) setStatus('idle')
    return finish(false)
  }, [finish])
  const resetError = useCallback(() => setStatus('idle'), [])

  useEffect(
    () => () => {
      attempt.current++
      teardown()
    },
    [teardown],
  )

  return { status, elapsed, level, analyser, start, stop, cancel, pause, resume, resetError }
}
