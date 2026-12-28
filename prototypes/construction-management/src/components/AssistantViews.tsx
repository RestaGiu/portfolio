import { motion } from 'motion/react'
import { ArrowRight, Check, ClipboardPen, History, LayoutGrid, Loader2, Lock, MessageCircleMore, Mic, Pencil } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { AGENTS, type AgentId } from '../data/agents'
import { siteById } from '../data/sites'
import { MAX_RECORDING_SECONDS, type RecorderStatus } from '../hooks/useRecorder'
import { formatDuration, itemLabel, relativeTime } from '../lib/format'
import type { Intent } from '../lib/intents'
import { moveWarning, useStore, type HistoryEntry } from '../lib/store'
import { useAgent } from './agentContext'
import { Mascot, type Mood } from './Mascot'
import { ActionRow, CloseButton, HeroButton, OutlineButton, Panel, PrimaryButton, RoundButton } from './ui'
import { Waveform } from './Waveform'

/** O mascote "viaja" entre as posições de cada estado (layoutId compartilhado). */
export function SharedMascot(props: { mood: Mood; size?: number; level?: RefObject<number>; thought?: boolean }) {
  const agent = useAgent()
  return (
    <motion.div layoutId={`mascot-${agent.id}`} transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
      <Mascot {...props} colors={agent.body} label={`${agent.name} assistant`} />
    </motion.div>
  )
}

export function Typewriter({ text, duration = 1200, instant = false }: { text: string; duration?: number; instant?: boolean }) {
  const words = useMemo(() => text.split(' '), [text])
  const [count, setCount] = useState(instant ? words.length : 0)
  useEffect(() => {
    if (instant) return setCount(words.length)
    setCount(0)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setCount(i)
      if (i >= words.length) clearInterval(id)
    }, duration / words.length)
    return () => clearInterval(id)
  }, [words, duration, instant])
  return (
    <>
      {words.slice(0, count).join(' ')}
      <span className="opacity-0" aria-hidden>
        {' '}
        {words.slice(count).join(' ')}
      </span>
    </>
  )
}

export function AgentPickerView({ onPick, onLocked, onClose }: { onPick: (id: AgentId) => void; onLocked: (id: AgentId) => void; onClose: () => void }) {
  const { level } = useStore()
  return (
    <>
      <Panel className="px-3.5 pb-3.5 pt-6">
        <p className="text-center text-[15px] font-semibold leading-tight text-ink-900">Hi, Marina!</p>
        <p className="mt-0.5 text-center text-[12px] leading-snug text-ink-500">What do you want to talk about?</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {AGENTS.map((a, i) => {
            const locked = a.advanced && level === 'basico'
            return (
              <motion.button
                key={a.id}
                type="button"
                onClick={() => (locked ? onLocked(a.id) : onPick(a.id))}
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.06 + i * 0.05, type: 'spring', stiffness: 380, damping: 26 }}
                style={{ '--tint': a.palette['600'], '--tint-soft': a.palette['50'] } as React.CSSProperties}
                className="press flex min-w-0 flex-col items-center rounded-[18px] bg-white px-2 pb-3.5 pt-4 text-center ring-1 ring-black/5 hover:bg-[var(--tint-soft)] hover:ring-[var(--tint)]"
              >
                <motion.div aria-hidden layoutId={`mascot-${a.id}`} transition={{ type: 'spring', stiffness: 320, damping: 30 }} className={locked ? 'opacity-40 grayscale' : ''}>
                  <Mascot mood="idle" size={40} colors={a.body} label="" />
                </motion.div>
                <span className="mt-3 text-[13px] font-semibold leading-tight text-ink-900">{a.name}</span>
                <span className="mt-1 flex items-center gap-1 text-[11px] leading-snug text-ink-500">
                  {locked ? (
                    <>
                      <Lock size={10} /> In Advanced
                    </>
                  ) : (
                    a.role
                  )}
                </span>
              </motion.button>
            )
          })}
        </div>
      </Panel>
      <ActionRow>
        <CloseButton label="Close assistant" onClick={onClose} />
      </ActionRow>
    </>
  )
}

const Suggestions = ({ items, onPick }: { items: string[]; onPick: (text: string) => void }) => (
  <div className="mt-1.5 flex flex-wrap gap-1.5">
    {items.map((s) => (
      <button key={s} type="button" onClick={() => onPick(s)} className="press max-w-full rounded-[18px] border border-brand-600/20 bg-brand-50/60 px-3 py-2 text-left text-[12px] leading-snug text-brand-800 hover:bg-brand-50">
        {s}
      </button>
    ))}
  </div>
)

const Label = ({ children }: { children: ReactNode }) => <p className="text-[11px] font-medium text-ink-500">{children}</p>

export function IdleView(props: {
  micError: string | null
  onMic: () => void
  onType: () => void
  onAsk: (text: string) => void
  onAgents: () => void
  onHistory: () => void
  onClose: () => void
}) {
  const agent = useAgent()
  return (
    <>
      <Panel className="flex items-center gap-4 py-5 pl-6 pr-3">
        <SharedMascot mood="idle" size={40} />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-tight text-ink-900">{agent.name}</p>
          <p className="mt-0.5 text-[12px] leading-snug text-ink-500">{agent.greeting}</p>
        </div>
        <button type="button" onClick={props.onAgents} aria-label="Change topic" title="Change topic" className="press grid size-11 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-white">
          <LayoutGrid size={18} strokeWidth={1.8} />
        </button>
      </Panel>
      <div className="px-0.5 pt-3.5">
        <Label>Ask, for example</Label>
        <Suggestions items={agent.suggestions} onPick={props.onAsk} />
      </div>
      {props.micError && (
        <div role="alert" className="mt-3 rounded-2xl bg-[#fdf0dc] px-4 py-3 text-[12px] leading-snug text-[#7d4300]">
          {props.micError}{' '}
          <button type="button" onClick={props.onType} className="font-semibold underline underline-offset-2">
            type your request
          </button>
        </div>
      )}
      <HeroButton icon={Mic} caption="Tap to talk" label="Talk to the assistant" onClick={props.onMic} />
      <ActionRow>
        <RoundButton icon={MessageCircleMore} label="Type a request" onClick={props.onType} />
        <RoundButton icon={History} label="Recent" onClick={props.onHistory} />
        <CloseButton label="Close assistant" onClick={props.onClose} />
      </ActionRow>
    </>
  )
}

export function RecordingView(props: {
  status: RecorderStatus
  elapsed: number
  level: RefObject<number>
  analyser: RefObject<AnalyserNode | null>
  onDone: () => void
  onType: () => void
  onCancel: () => void
}) {
  const requesting = props.status === 'requesting'
  const paused = props.status === 'paused'
  return (
    <>
      <Panel className="px-6 pb-3 pt-6">
        <div className="flex items-center gap-4">
          <SharedMascot mood={paused || requesting ? 'idle' : 'listening'} size={40} level={props.level} />
          <div className="min-w-0 flex-1">
            <Waveform analyser={props.analyser} active={props.status === 'recording'} />
          </div>
        </div>
        <div className="mt-3 flex items-center">
          <span className="flex items-center gap-1.5 text-[11px] text-ink-500">
            {requesting ? (
              <>
                <Loader2 size={12} className="animate-spin" /> Waiting for microphone permission…
              </>
            ) : (
              <>
                <span className={`size-1.5 rounded-full bg-danger ${paused ? '' : 'rec-dot'}`} />
                {paused ? 'Paused' : 'Listening'} · <span className="tabular-nums">{formatDuration(props.elapsed)}</span>
              </>
            )}
          </span>
        </div>
      </Panel>
      {/* concluir é a ação principal: sozinho e longe do cancelar, para evitar toque errado */}
      <HeroButton
        icon={Check}
        caption="Done"
        label={`Finish recording · ${formatDuration(props.elapsed)} of ${formatDuration(MAX_RECORDING_SECONDS)}`}
        progress={props.elapsed / MAX_RECORDING_SECONDS}
        disabled={requesting}
        onClick={props.onDone}
      />
      <ActionRow>
        <RoundButton icon={MessageCircleMore} label="Type instead" onClick={props.onType} />
        <CloseButton label="Cancel recording" onClick={props.onCancel} />
      </ActionRow>
    </>
  )
}

export function TypingView(props: {
  initial: string
  onSubmit: (text: string) => void
  onMic: () => void
  onBack: () => void
}) {
  const agent = useAgent()
  const suggestions = agent.suggestions
  const [text, setText] = useState(props.initial)
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const id = setTimeout(() => {
      el.focus({ preventScroll: true })
      el.setSelectionRange(el.value.length, el.value.length)
    }, 280)
    return () => clearTimeout(id)
  }, [])
  // o campo cresce com o texto (até um limite) em vez de cortar o conteúdo
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 92), 168)}px`
  }, [text])
  const submit = () => text.trim() && props.onSubmit(text.trim())

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Panel className="flex items-center gap-4 py-5 pl-6 pr-5">
        <SharedMascot mood="attentive" size={40} />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold leading-tight text-ink-900">
            Write your question or request
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-ink-500">Write as you would to a colleague.</p>
        </div>
      </Panel>
      <div className="relative mt-3">
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              submit()
            }
          }}
          rows={3}
          placeholder={agent.placeholder}
          className="no-scrollbar block w-full resize-none rounded-[18px] border border-ink-300/80 bg-white py-3 pl-4 pr-12 text-[16px] leading-relaxed sm:text-[13px] text-ink-900 outline-none transition-[border-color,box-shadow] placeholder:text-ink-400 focus-visible:outline-none focus:border-brand-600 focus:shadow-[inset_0_0_0_1px_var(--color-brand-600)]"
        />
        <button
          type="button"
          onClick={props.onMic}
          aria-label="Talk instead"
          title="Talk instead"
          className="press absolute bottom-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
        >
          <Mic size={15} />
        </button>
      </div>
      <p className="mt-3 px-0.5 text-[10.5px] font-medium uppercase tracking-wide text-ink-400">Suggestions</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setText(s)
              ref.current?.focus({ preventScroll: true })
            }}
            className="press max-w-full rounded-full border border-brand-600/20 bg-brand-50/60 px-3 py-1.5 text-left text-[11px] leading-snug text-brand-800 hover:bg-brand-50"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2.5 pb-1">
        <PrimaryButton type="submit" disabled={!text.trim()}>
          Send
        </PrimaryButton>
        <OutlineButton onClick={props.onBack}>Back</OutlineButton>
      </div>
    </form>
  )
}

/** Fica visível também no resultado, onde a pessoa nota que a frase não é a que falou. */
export function VoiceDemoNote({ className = '' }: { className?: string }) {
  return <p className={`mt-2 text-[11px] leading-snug text-ink-500 ${className}`}>Demo: this sentence is an example. Your audio is not transcribed or sent.</p>
}

/** Lê o pedido e, quando ele altera dados, mostra o que será feito e espera a confirmação. */
export function ProcessingView(props: {
  text: string
  source: 'voice' | 'text'
  /** null enquanto o pedido ainda está sendo lido. */
  intent: Intent | null
  onConfirm: () => void
  onEdit: () => void
  onRerecord: () => void
  onAsk: (text: string) => void
  onUpgrade: () => void
  onCancel: () => void
}) {
  const s = useStore()
  const agent = useAgent()
  const { intent, source } = props
  const voice = source === 'voice'
  const title = !intent
    ? voice
      ? 'Transcribing your audio'
      : 'Reading your request'
    : { query: 'Checking', action: 'Shall I confirm?', incomplete: 'One detail is missing', locked: 'This is in Advanced', unknown: 'I didn’t understand' }[intent.type]
  const subtitle = !intent ? 'One moment…' : intent.type === 'action' ? 'Nothing changes until you confirm.' : ''
  const move = intent?.type === 'action' && intent.action.kind === 'move' ? intent.action : null
  const log = intent?.type === 'action' && intent.action.kind === 'log' ? intent.action : null
  const warning = move && moveWarning(s, move.move)

  return (
    <>
      <Panel className="flex items-center gap-6 py-4 pl-5 pr-4">
        <SharedMascot mood={!intent ? 'thinking' : 'speaking'} size={36} thought={!intent} />
        <div role="status" className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-tight text-brand-700">{title}</p>
          {subtitle && <p className="mt-0.5 text-[12px] leading-snug text-ink-500">{subtitle}</p>}
        </div>
      </Panel>
      <section className="mt-3 rounded-[18px] border border-[#e6e4e0] px-4 py-3">
        <Label>{voice ? 'Transcript' : 'You wrote'}</Label>
        <p className="mt-1 text-[13px] leading-[1.5] text-ink-900">
          <Typewriter text={props.text} duration={1000} instant={!voice || Boolean(intent)} />
        </p>
        {voice && <VoiceDemoNote />}
      </section>

      {move && (
        <section className="mt-3 rounded-[18px] bg-brand-50 px-4 py-3.5">
          <Label>Transfer</Label>
          <p className="mt-1 text-[15px] font-semibold text-ink-900">{itemLabel(move.move.item)}</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-700">
            {siteById(move.move.from).name} <ArrowRight size={14} aria-label="to" className="shrink-0" /> {siteById(move.move.to).name}
          </p>
          {move.suggestedFrom && <p className="mt-2 text-[12px] leading-snug text-ink-700">You didn’t say where from. I suggested the location with the most spare stock.</p>}
          {warning && <p className="mt-2 text-[12px] leading-snug text-[#7d4300]">Note: {warning}</p>}
        </section>
      )}
      {log && (
        <section className="mt-3 rounded-[18px] bg-brand-50 px-4 py-3.5">
          <Label>Incident at {siteById(log.siteId).name}</Label>
          <p className="mt-1 flex gap-2 text-[13.5px] font-medium leading-snug text-ink-900">
            <ClipboardPen size={16} className="mt-0.5 shrink-0 text-brand-700" /> {log.text}
          </p>
        </section>
      )}
      {intent && (intent.type === 'incomplete' || intent.type === 'unknown') && (
        <section className="px-1 pt-4">
          <p className="text-[13px] leading-snug text-ink-900">{intent.message}</p>
          {intent.type === 'unknown' && <Suggestions items={agent.suggestions} onPick={props.onAsk} />}
        </section>
      )}
      {intent?.type === 'locked' && (
        <p className="px-1 pt-4 text-[13px] leading-snug text-ink-900">Materials, tools and transfers are part of Advanced. Switch level and continue this request?</p>
      )}

      {intent?.type === 'action' && <HeroButton icon={Check} caption="Confirm" onClick={props.onConfirm} />}
      {intent?.type === 'incomplete' && <HeroButton icon={Pencil} caption="Complete request" onClick={props.onEdit} />}
      {intent?.type === 'locked' && (
        <div className="mt-4">
          <PrimaryButton onClick={props.onUpgrade}>Use Advanced</PrimaryButton>
        </div>
      )}
      <ActionRow>
        {intent && intent.type !== 'incomplete' && <RoundButton icon={Pencil} label="Edit text" onClick={props.onEdit} />}
        {intent && <RoundButton icon={Mic} label="Talk again" onClick={props.onRerecord} />}
        <CloseButton label="Cancel" onClick={props.onCancel} />
      </ActionRow>
    </>
  )
}

export function HistoryView({ entries, onSelect, onBack }: { entries: HistoryEntry[]; onSelect: (e: HistoryEntry) => void; onBack: () => void }) {
  return (
    <>
      <Panel className="px-5 py-4">
        <p className="text-[15px] font-semibold text-ink-900">Recent requests</p>
        <p className="mt-0.5 text-[12px] text-ink-500">Tap to ask again.</p>
      </Panel>
      <ul className="mt-2">
        {entries.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => onSelect(e)} className="flex min-h-12 w-full flex-col justify-center border-b border-[#efedea] px-2 py-2.5 text-left hover:bg-surface">
              <span className="text-[13px] leading-snug text-ink-900">{e.text}</span>
              <span className="mt-0.5 text-[11.5px] text-ink-500">{relativeTime(e.at)}</span>
            </button>
          </li>
        ))}
      </ul>
      {!entries.length && <p className="px-2 py-6 text-center text-[12.5px] text-ink-500">Your requests will appear here.</p>}
      <div className="mt-3 pb-1">
        <OutlineButton onClick={onBack}>Back</OutlineButton>
      </div>
    </>
  )
}
