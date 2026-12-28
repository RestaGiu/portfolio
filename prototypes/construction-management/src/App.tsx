import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeftRight, ClipboardList, HardHat, House, Mic, NotebookPen, Package, Wrench, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Assistant } from './components/Assistant'
import { Home } from './components/Home'
import type { Screen } from './components/kit'
import { PhoneFrame, PhoneScreen } from './components/PhoneFrame'
import { LogsView, SiteView, SitesView, SuppliesView, TasksView, ToolsView, TransfersView } from './components/screens'
import { ToastProvider } from './components/ui'
import type { AgentId } from './data/agents'
import { useStore } from './lib/store'

const MOBILE_QUERY = '(max-width: 520px)'

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile
}

type Tab = [Screen, string, LucideIcon]
const HOME: Tab = [{ name: 'home' }, 'Home', House]
const TABS: Record<'basico' | 'avancado', [Tab, Tab, Tab, Tab]> = {
  basico: [HOME, [{ name: 'sites' }, 'Sites', HardHat], [{ name: 'tasks' }, 'Tasks', ClipboardList], [{ name: 'logs' }, 'Incidents', NotebookPen]],
  avancado: [HOME, [{ name: 'supplies' }, 'Materials', Package], [{ name: 'tools' }, 'Tools', Wrench], [{ name: 'transfers' }, 'Transfers', ArrowLeftRight]],
}
/** Assunto com que o assistente abre em cada tela. No início, a pessoa escolhe. */
const CONTEXT: Partial<Record<Screen['name'], AgentId>> = { sites: 'obras', site: 'obras', tasks: 'obras', logs: 'obras', supplies: 'insumos', tools: 'ferramentas', transfers: 'transferencias' }

function DemoApp() {
  const { level } = useStore()
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [visit, setVisit] = useState(0)
  const [assistant, setAssistant] = useState(false)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const timer = useRef(0)

  const notify = useCallback((message: string) => {
    clearTimeout(timer.current)
    setToast({ id: Date.now(), message })
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])
  const go = (next: Screen) => {
    setScreen(next)
    setVisit((v) => v + 1)
  }

  const [a, b, c, d] = TABS[level]
  const tab = ([target, label, Icon]: Tab) => {
    const active = target.name === screen.name || (target.name === 'sites' && screen.name === 'site')
    return (
      <button key={label} type="button" aria-current={active ? 'page' : undefined} onClick={() => go(target)} className={`flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[10.5px] font-medium ${active ? 'text-brand-700' : 'text-ink-500'}`}>
        <Icon size={21} strokeWidth={active ? 2 : 1.6} />
        {label}
      </button>
    )
  }

  return (
    <ToastProvider value={notify}>
      <div className="h-full" inert={assistant}>
        <div key={visit} className="h-full">
          {screen.name === 'home' && <Home go={go} onAssistant={() => setAssistant(true)} />}
          {screen.name === 'sites' && <SitesView go={go} />}
          {screen.name === 'site' && <SiteView id={screen.id} go={go} onBack={() => go({ name: 'sites' })} />}
          {screen.name === 'tasks' && <TasksView />}
          {screen.name === 'logs' && <LogsView />}
          {screen.name === 'supplies' && <SuppliesView low={screen.low} go={go} />}
          {screen.name === 'tools' && <ToolsView id={screen.id} go={go} />}
          {screen.name === 'transfers' && <TransfersView />}
        </div>
        <nav aria-label="Main" className="absolute inset-x-0 bottom-0 z-30 flex items-center border-t border-[#e6e4e0] bg-white px-1 pb-[var(--safe-bottom)] pt-1">
          {tab(a)}
          {tab(b)}
          <button type="button" onClick={() => setAssistant(true)} aria-label="Talk to the assistant" className="press -mt-7 mx-1 grid size-[60px] shrink-0 place-items-center rounded-full bg-brand-600 text-white ring-4 ring-white hover:bg-brand-500">
            <Mic size={25} />
          </button>
          {tab(c)}
          {tab(d)}
        </nav>
      </div>
      <Assistant open={assistant} start={CONTEXT[screen.name] ?? (level === 'basico' ? 'obras' : null)} onClose={() => setAssistant(false)} go={go} />
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            role="status"
            className="pointer-events-none absolute inset-x-6 bottom-[calc(var(--safe-bottom)+92px)] z-[60] mx-auto w-fit max-w-[calc(100%-48px)] rounded-full bg-ink-900 px-4 py-2.5 text-center text-[12.5px] text-white shadow-lg"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </ToastProvider>
  )
}

export function App() {
  if (useIsMobile())
    return (
      <div className="h-dvh">
        <PhoneScreen>
          <DemoApp />
        </PhoneScreen>
      </div>
    )
  return (
    <main className="flex min-h-dvh items-center justify-center overflow-hidden px-8 py-5">
      <PhoneFrame>
        <DemoApp />
      </PhoneFrame>
    </main>
  )
}
