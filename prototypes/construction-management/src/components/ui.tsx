import { motion } from 'motion/react'
import { Mic, X, type LucideIcon } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-[24px] bg-gradient-to-b from-[#f5f6f7] to-[#eeefef] ${className}`}>{children}</div>
}

export function ActionRow({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-center gap-5 pb-2.5 pt-5">{children}</div>
}

export function RoundButton({
  icon: Icon,
  label,
  onClick,
  badge = false,
  count,
  disabled = false,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  badge?: boolean
  /** Número exibido no canto (ex.: itens pendentes). */
  count?: number
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="press relative grid size-12 place-items-center rounded-full bg-chip text-ink-500 hover:bg-[#e4e4e4] disabled:opacity-40"
    >
      <Icon size={20} strokeWidth={1.6} />
      {badge && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-0.5 -top-0.5 size-4 rounded-full bg-accent ring-2 ring-white"
        />
      )}
      {count !== undefined && count > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white"
        >
          {count}
        </motion.span>
      )}
    </button>
  )
}

export function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="press grid size-12 place-items-center rounded-full border-[1.5px] border-[#e5484d] bg-white text-[#e5484d] hover:bg-[#fdeeee]"
    >
      {/* ghost: só borda e ícone, para não competir com a cor dos assistentes */}
      <X size={22} strokeWidth={1.8} />
    </button>
  )
}

export function MicButton({
  onClick,
  size = 44,
  halo = true,
  label = 'Talk to the assistant',
}: {
  onClick: () => void
  size?: number
  halo?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`press relative isolate grid shrink-0 place-items-center rounded-full bg-brand-600 text-white hover:bg-brand-500 ${halo ? 'mic-halo' : ''}`}
      style={{ width: size, height: size }}
    >
      <Mic size={size * 0.42} strokeWidth={2} />
    </button>
  )
}

/** Ação principal da tela: redonda, grande, centralizada e com legenda. */
export function HeroButton({
  icon: Icon,
  caption,
  label,
  progress,
  disabled = false,
  onClick,
}: {
  icon: LucideIcon
  caption: string
  label?: string
  /** 0–1: desenha um arco de progresso em volta do botão (ex.: tempo de gravação). */
  progress?: number
  disabled?: boolean
  onClick: () => void
}) {
  const r = 38
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center pt-5">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label ?? caption}
        className="press relative grid size-[68px] place-items-center rounded-full bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-40"
      >
        {progress !== undefined && (
          <svg
            aria-hidden
            viewBox="0 0 80 80"
            className="pointer-events-none absolute -inset-[6px] size-[80px] -rotate-90"
          >
            <circle cx="40" cy="40" r={r} fill="none" strokeWidth="2.5" className="stroke-brand-600/15" />
            <circle
              cx="40"
              cy="40"
              r={r}
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - Math.min(1, progress))}
              className="stroke-brand-600 transition-[stroke-dashoffset] duration-500 ease-linear"
            />
          </svg>
        )}
        <Icon size={28} strokeWidth={2} />
      </button>
      <span aria-hidden className="mt-2 text-[11.5px] font-medium text-ink-700">
        {caption}
      </span>
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="press flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand-600 text-[14px] font-normal tracking-wide text-white hover:bg-brand-500 disabled:bg-ink-300"
    >
      {children}
    </button>
  )
}

export function OutlineButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-ink-300 bg-white text-[14px] text-ink-900 hover:bg-surface"
    >
      {children}
    </button>
  )
}

/** Anima a altura do cartão entre os estados da conversa. */
export function AutoHeight({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <motion.div
      initial={false}
      animate={{ height }}
      transition={{ type: 'spring', stiffness: 420, damping: 40 }}
      className="-m-1 overflow-clip"
    >
      {/* folga de 4px para contornos de foco não serem cortados */}
      <div ref={ref} className="p-1">
        {children}
      </div>
    </motion.div>
  )
}

/** Entrada/saída suave do conteúdo de cada estado. */
export function ViewTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.26, ease: [0.2, 0.8, 0.2, 1] } }}
      exit={{ opacity: 0, y: -6, filter: 'blur(2px)', transition: { duration: 0.12 } }}
    >
      {children}
    </motion.div>
  )
}

export { ToastProvider, useToast } from './toast'
