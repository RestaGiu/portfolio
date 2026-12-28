import { useEffect, useRef, useState, type ReactNode } from 'react'

const SCREEN_W = 402
const SCREEN_H = 874
const BEZEL = 12

/** Mockup de iPhone (desktop). Toda rolagem/transição fica restrita à tela. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)
  const frameW = SCREEN_W + BEZEL * 2
  const frameH = SCREEN_H + BEZEL * 2

  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 40) / frameH, (window.innerWidth - 32) / frameW))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [frameH, frameW])

  return (
    <div style={{ width: frameW * scale, height: frameH * scale }} className="relative shrink-0">
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: frameW, height: frameH, transform: `scale(${scale})` }}
      >
        {/* botões laterais */}
        <span className="absolute -left-[3px] top-[170px] h-8 w-[4px] rounded-l bg-[#2b2b2e]" />
        <span className="absolute -left-[3px] top-[228px] h-16 w-[4px] rounded-l bg-[#2b2b2e]" />
        <span className="absolute -left-[3px] top-[306px] h-16 w-[4px] rounded-l bg-[#2b2b2e]" />
        <span className="absolute -right-[3px] top-[250px] h-24 w-[4px] rounded-r bg-[#2b2b2e]" />

        <div className="absolute inset-0 rounded-[68px] bg-gradient-to-b from-[#3a3a3e] via-[#1c1c1f] to-[#2a2a2d] p-[2px] shadow-[0_50px_100px_-30px_rgba(0,40,30,0.45),0_30px_60px_-30px_rgba(0,0,0,0.5)]">
          <div className="h-full w-full rounded-[66px] bg-black p-[10px]">
            <PhoneScreen frame>{children}</PhoneScreen>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Tela do app — usada dentro da moldura (desktop) ou em tela cheia (celular). */
export function PhoneScreen({ children, frame = false }: { children: ReactNode; frame?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => el.style.setProperty('--screen-h', `${el.clientHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`relative isolate h-full w-full overflow-hidden bg-white ${frame ? 'rounded-[56px]' : ''}`}
      style={
        {
          '--safe-top': frame ? '54px' : 'max(env(safe-area-inset-top), 12px)',
          '--safe-bottom': frame ? '22px' : 'max(env(safe-area-inset-bottom), 12px)',
        } as React.CSSProperties
      }
    >
      {frame && <StatusBar />}
      {children}
      {frame && (
        <>
          <div className="pointer-events-none absolute left-1/2 top-[11px] z-[70] h-[37px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
          <div className="pointer-events-none absolute bottom-2 left-1/2 z-[70] h-[5px] w-[136px] -translate-x-1/2 rounded-full bg-black/85" />
        </>
      )}
    </div>
  )
}

function StatusBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[65] flex h-[54px] items-center justify-between pl-[52px] pr-[34px] pt-1 text-[16px] font-semibold text-black">
      <span className="font-[system-ui] tracking-tight">9:41</span>
      <span className="flex items-center gap-[6px]">
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
          <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
          <path d="M8 2.6c2.4 0 4.6.9 6.2 2.5l1.2-1.3A10.4 10.4 0 0 0 8 .8 10.4 10.4 0 0 0 .6 3.8l1.2 1.3A8.6 8.6 0 0 1 8 2.6Z" fill="currentColor" />
          <path d="M8 6c1.5 0 2.8.6 3.8 1.5L13 6.2A7 7 0 0 0 8 4.2a7 7 0 0 0-5 2l1.2 1.3C5.2 6.6 6.5 6 8 6Z" fill="currentColor" />
          <path d="m8 11.6 2.4-2.6A3.4 3.4 0 0 0 8 8a3.4 3.4 0 0 0-2.4 1Z" fill="currentColor" />
        </svg>
        <span className="relative flex h-[13px] w-[27px] items-center rounded-[4px] border border-black/40 p-[1.5px]">
          <span className="h-full w-[80%] rounded-[2px] bg-black" />
          <span className="absolute -right-[3px] top-1/2 h-1 w-[1.5px] -translate-y-1/2 rounded-r bg-black/40" />
        </span>
      </span>
    </div>
  )
}
