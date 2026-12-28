import { motion } from 'motion/react'
import { ArrowLeftRight, ChevronRight, ClipboardPen, PackageOpen, RotateCcw, Wrench, type LucideIcon } from 'lucide-react'
import { AGENTS } from '../data/agents'
import { TASKS, WORKSITES } from '../data/sites'
import { plural } from '../lib/format'
import { lateTools, pendingTransfers, resetDemo, setLevel, stockRows, useStore, type Level } from '../lib/store'
import { SiteCard, TaskRow } from './cards'
import { LinkButton, Section, type Go } from './kit'
import { Mascot } from './Mascot'
import { MicButton, useToast } from './ui'

const LEVELS: [Level, string][] = [
  ['basico', 'Basic'],
  ['avancado', 'Advanced'],
]

function LevelSwitch() {
  const { level } = useStore()
  return (
    <div className="px-5">
      <div role="group" aria-label="App level" className="flex rounded-full bg-surface p-1">
        {LEVELS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={level === id} onClick={() => setLevel(id)} className={`relative h-10 flex-1 rounded-full text-[13px] font-medium ${level === id ? 'text-ink-900' : 'text-ink-500'}`}>
            {level === id && <motion.span layoutId="level" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.13)]" />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-[11.5px] text-ink-500">{level === 'basico' ? 'Sites, tasks, team and incidents' : 'Everything in Basic, plus materials, tools and transfers'}</p>
    </div>
  )
}

/** Básico: o dia da obra em uma tela. */
function HomeBasic({ go }: { go: Go }) {
  const { doneTasks } = useStore()
  const open = TASKS.filter((t) => !doneTasks.includes(t.id))
  return (
    <>
      <Section title="Your sites" action={<LinkButton onClick={() => go({ name: 'sites' })}>View all</LinkButton>}>
        <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5">
          {WORKSITES.map((x) => (
            <div key={x.id} className="w-[272px] shrink-0 snap-center">
              <SiteCard site={x} onClick={() => go({ name: 'site', id: x.id })} />
            </div>
          ))}
        </div>
      </Section>
      <Section title={`Today · ${plural(open.length, 'open task', 'open tasks')}`} action={<LinkButton onClick={() => go({ name: 'tasks' })}>View all</LinkButton>}>
        <div className="flex flex-col gap-2">
          {(open.length ? open : TASKS).slice(0, 3).map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </div>
      </Section>
      <button type="button" onClick={() => go({ name: 'logs' })} className="press mt-5 flex min-h-14 w-full items-center gap-3 rounded-[16px] bg-brand-900 px-4 text-left text-white">
        <ClipboardPen size={20} strokeWidth={1.7} />
        <span className="flex-1 text-[13.5px] font-medium">Log an incident</span>
        <ChevronRight size={18} />
      </button>
    </>
  )
}

/** Avançado: começa pelo que precisa de decisão entre as obras. */
function HomeAdvanced({ go }: { go: Go }) {
  const s = useStore()
  const low = stockRows(s).filter((r) => r.low).length
  const late = lateTools(s).length
  const moving = pendingTransfers(s).length
  const rows: { icon: LucideIcon; count: number; one: string; many: string; none: string; onClick: () => void }[] = [
    { icon: PackageOpen, count: low, one: 'material below minimum', many: 'materials below minimum', none: 'All materials above minimum', onClick: () => go({ name: 'supplies', low: true }) },
    { icon: Wrench, count: late, one: 'tool with an overdue return', many: 'tools with overdue returns', none: 'No overdue returns', onClick: () => go({ name: 'tools' }) },
    { icon: ArrowLeftRight, count: moving, one: 'shipment waiting to be received', many: 'shipments waiting to be received', none: 'Nothing in transit', onClick: () => go({ name: 'transfers' }) },
  ]
  return (
    <>
      <Section title="Needs attention">
        <div className="overflow-hidden rounded-[18px] bg-brand-900 text-white">
          {rows.map(({ icon: Icon, count, one, many, none, onClick }) => (
            <button key={many} type="button" onClick={onClick} className="flex min-h-16 w-full items-center gap-3.5 border-b border-white/12 px-4 text-left last:border-0 hover:bg-white/5">
              <Icon size={20} strokeWidth={1.7} className="shrink-0 text-[#f3b48b]" />
              <span className="flex-1 text-[13px] leading-snug">{count ? <><strong className="text-[17px] font-semibold tabular-nums">{count}</strong> {count === 1 ? one : many}</> : none}</span>
              <ChevronRight size={18} className="text-white/70" />
            </button>
          ))}
        </div>
      </Section>
      <Section title="Your sites" action={<LinkButton onClick={() => go({ name: 'sites' })}>View all</LinkButton>}>
        <div className="flex flex-col gap-2.5">
          {WORKSITES.map((x) => (
            <SiteCard key={x.id} site={x} onClick={() => go({ name: 'site', id: x.id })} />
          ))}
        </div>
      </Section>
      <Section title="Today's tasks" action={<LinkButton onClick={() => go({ name: 'tasks' })}>View all</LinkButton>}>
        <div className="flex flex-col gap-2">{TASKS.slice(0, 3).map((t) => <TaskRow key={t.id} task={t} />)}</div>
      </Section>
    </>
  )
}

export function Home({ go, onAssistant }: { go: Go; onAssistant: () => void }) {
  const { level } = useStore()
  const toast = useToast()
  const agents = AGENTS.filter((a) => level === 'avancado' || !a.advanced)
  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-32 pt-[calc(var(--safe-top)+10px)]">
      <header className="flex items-center gap-3 px-5">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] text-ink-500">Hi, Marina</p>
          <h1 className="text-[21px] font-semibold leading-tight text-ink-900">Jobsite</h1>
        </div>
        <div aria-hidden className="grid size-11 place-items-center rounded-full bg-brand-100 text-[14px] font-semibold text-brand-800">MA</div>
      </header>
      <div className="mt-4"><LevelSwitch /></div>
      <div className="mx-5 mt-4 flex items-center gap-3 rounded-[18px] border border-[#e6e4e0] bg-white py-3 pl-4 pr-3 shadow-[0_6px_20px_-12px_rgba(0,0,0,0.25)]">
        <button type="button" onClick={onAssistant} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span aria-hidden className="flex shrink-0 -space-x-3.5">
            {agents.map((a, i) => (
              <span key={a.id} className="rounded-[10px] bg-white p-[2px]" style={{ zIndex: agents.length - i }}>
                <Mascot mood="idle" size={28} colors={a.body} label="" />
              </span>
            ))}
          </span>
          <span className="min-w-0">
            <span className="block text-[14px] font-semibold leading-tight text-ink-900">Assistant</span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-500">{level === 'basico' ? 'Ask about your sites' : 'Ask, or request a transfer'}</span>
          </span>
        </button>
        <MicButton onClick={onAssistant} size={44} halo={false} label="Open the assistant" />
      </div>
      <div className="px-5">
        {level === 'basico' ? <HomeBasic go={go} /> : <HomeAdvanced go={go} />}
        <footer className="mt-8 border-t border-[#e6e4e0] pt-4 text-center text-[11.5px] leading-relaxed text-ink-500">
          Prototype with fictional data and simulated AI. Nothing leaves this browser.
          <button
            type="button"
            onClick={() => {
              resetDemo()
              toast('Demo data restored')
            }}
            className="mx-auto mt-1 flex h-10 items-center gap-1.5 px-3 font-medium text-brand-700 hover:underline"
          >
            <RotateCcw size={13} /> Restore data
          </button>
        </footer>
      </div>
    </div>
  )
}
