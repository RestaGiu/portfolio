import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

/** Peças comuns às telas do app (fora do assistente). */
export type Screen =
  | { name: 'home' }
  | { name: 'sites' }
  | { name: 'site'; id: import('../data/sites').SiteId }
  | { name: 'tasks' }
  | { name: 'logs' }
  | { name: 'supplies'; low?: boolean }
  | { name: 'tools'; id?: import('../data/tools').ToolId }
  | { name: 'transfers' }

export type Go = (screen: Screen) => void

export function ScreenShell({ title, hint, onBack, action, children }: { title: string; hint?: string; onBack?: () => void; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="no-scrollbar h-full overflow-y-auto px-5 pb-32 pt-[calc(var(--safe-top)+8px)]">
      <header className="flex min-h-11 items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back" className="press -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-700 hover:bg-surface">
            <ChevronLeft size={22} strokeWidth={1.8} />
          </button>
        )}
        <h1 className="min-w-0 flex-1 text-[21px] font-semibold leading-tight text-ink-900">{title}</h1>
        {action}
      </header>
      {hint && <p className="mt-1 text-[12.5px] leading-snug text-ink-500">{hint}</p>}
      <div className="mt-4">{children}</div>
    </div>
  )
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-7">
      <div className="mb-2.5 flex min-h-6 items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export const LinkButton = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="-my-2 -mr-1.5 flex items-center rounded-full px-1.5 py-2 text-[12.5px] font-medium text-brand-700 hover:underline">
    {children} <ChevronRight size={14} />
  </button>
)

type Tone = 'danger' | 'warn' | 'ok' | 'neutral'
const TONES: Record<Tone, string> = {
  danger: 'bg-[#fdecea] text-[#a3231f]',
  warn: 'bg-[#fdf0dc] text-[#7d4300]',
  ok: 'bg-[#e5f3e9] text-[#205830]',
  neutral: 'bg-surface text-ink-700',
}
export const Pill = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ${TONES[tone]}`}>{children}</span>
)

export function Card({ onClick, children, className = '' }: { onClick?: () => void; children: ReactNode; className?: string }) {
  const base = `block w-full rounded-[16px] border border-[#e6e4e0] bg-white p-4 text-left ${className}`
  return onClick ? (
    <button type="button" onClick={onClick} className={`press ${base} hover:border-brand-600/40`}>
      {children}
    </button>
  ) : (
    <div className={base}>{children}</div>
  )
}

export function Progress({ value, planned, label }: { value: number; planned?: number; label: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="relative h-1.5 rounded-full bg-[#ebe8e3]">
      <span className="block h-full rounded-full bg-brand-600" style={{ width: `${value}%` }} />
      {planned !== undefined && <span aria-hidden className="absolute -top-1 h-3.5 w-0.5 rounded bg-ink-700" style={{ left: `${planned}%` }} />}
    </div>
  )
}

export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className={`press h-9 shrink-0 rounded-full border px-3.5 text-[12.5px] font-medium ${id === value ? 'border-brand-600 bg-brand-600 text-white' : 'border-[#dedbd6] bg-white text-ink-700'}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export function SmallButton({ children, onClick, solid = false, label }: { children: ReactNode; onClick: () => void; solid?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[12.5px] font-medium ${solid ? 'bg-brand-600 text-white hover:bg-brand-500' : 'border border-ink-300 bg-white text-ink-900 hover:bg-surface'}`}
    >
      {children}
    </button>
  )
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-[16px] bg-surface px-4 py-5 text-center text-[12.5px] text-ink-500">{children}</p>
)

/** Folha que sobe da base da tela. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return closeRef.current()
      if (e.key !== 'Tab' || !ref.current) return
      const els = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled), select, input, textarea')]
      const [first, last] = [els[0], els.at(-1)]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault()
        last?.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      before?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <motion.div className="absolute inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%', transition: { duration: 0.18, ease: 'easeIn' } }}
        transition={{ type: 'spring', stiffness: 380, damping: 38 }}
        className="no-scrollbar absolute inset-x-0 bottom-0 max-h-[88%] overflow-y-auto rounded-t-[26px] bg-white px-5 pb-[calc(var(--safe-bottom)+18px)] pt-4 outline-none"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-ink-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="press -mr-2 grid size-11 place-items-center rounded-full text-ink-500 hover:bg-surface">
            <X size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

export const fieldClass =
  'mt-1.5 block h-12 w-full appearance-none rounded-[14px] border border-ink-300 bg-white px-3.5 text-[16px] text-ink-900 outline-none focus:border-brand-600 focus:shadow-[inset_0_0_0_1px_var(--color-brand-600)]'

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="mt-4 block text-[12.5px] font-medium text-ink-700">
    {label}
    {children}
  </label>
)
