import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AGENTS, agentById, paletteVars, type AgentId } from '../data/agents'
import { MAX_RECORDING_SECONDS, useRecorder } from '../hooks/useRecorder'
import { parseIntent, type Intent } from '../lib/intents'
import { addLog, createTransfer, getState, moveProblem, pushHistory, setLevel, useStore } from '../lib/store'
import { AgentContext } from './agentContext'
import { AgentPickerView, HistoryView, IdleView, ProcessingView, RecordingView, TypingView } from './AssistantViews'
import type { Go } from './kit'
import { ResultsView, type Outcome } from './ResultViews'
import { AutoHeight, ViewTransition, useToast } from './ui'

type View = 'agents' | 'idle' | 'recording' | 'typing' | 'processing' | 'results' | 'history'

interface Conversation {
  text: string
  source: 'voice' | 'text'
  intent: Intent | null
  outcome?: Outcome
}

const MIC_ERRORS = {
  denied: 'Microphone access was blocked. Allow it in this site’s settings or',
  unsupported: 'This browser cannot record audio here.',
  error: 'The microphone could not start. Check that it is available or',
}

export function Assistant({ open, start, onClose, go }: { open: boolean; start: AgentId | null; onClose: () => void; go: Go }) {
  const toast = useToast()
  const recorder = useRecorder()
  const { history } = useStore()
  const [agentId, setAgentId] = useState<AgentId>('obras')
  const agent = agentById(agentId)
  const [view, setView] = useState<View>('agents')
  const [conv, setConv] = useState<Conversation | null>(null)
  const [responding, setResponding] = useState(false)
  const [draft, setDraft] = useState('')
  const [micError, setMicError] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  const turns = useRef<Partial<Record<AgentId, number>>>({})
  const card = useRef<HTMLElement>(null)

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
  useEffect(() => () => clearTimers(), [])

  // define a tela no momento da abertura, antes de pintar. Mudanças de `start` com o assistente
  // aberto (ex.: troca de nível) não reiniciam a conversa.
  const [wasOpen, setWasOpen] = useState(false)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      if (start) setAgentId(start)
      setView(start ? 'idle' : 'agents')
    }
  }

  const reset = () => {
    clearTimers()
    void recorder.cancel()
    setConv(null)
    setMicError(null)
    setView('idle')
  }
  const close = () => {
    reset()
    onClose()
  }
  const closeRef = useRef(close)
  closeRef.current = close
  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const key = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      before?.focus({ preventScroll: true })
    }
  }, [open])
  // leva o foco para cada novo estado do cartão (a digitação foca o próprio campo)
  useEffect(() => {
    if (open && view !== 'typing') card.current?.focus({ preventScroll: true })
  }, [open, view])

  const showOutcome = (outcome: Outcome) => {
    setConv((c) => c && { ...c, outcome })
    setView('results')
    setResponding(true)
    later(1800, () => setResponding(false))
  }

  /** Nada sai do navegador: a interpretação é local, por palavras-chave (lib/intents.ts). */
  const run = (text: string, source: 'voice' | 'text') => {
    clearTimers()
    setConv({ text, source, intent: null })
    setView('processing')
    pushHistory(agentId, text)
    later(source === 'voice' ? 1600 : 700, () => {
      const intent = parseIntent(text, agentId, getState())
      if (intent.type !== 'locked') setAgentId(intent.agent)
      setConv({ text, source, intent })
      // consultas não alteram nada, então seguem direto; ações esperam a confirmação
      if (intent.type === 'query') later(350, () => showOutcome({ type: 'query', query: intent.query }))
    })
  }

  const confirm = () => {
    if (conv?.intent?.type !== 'action') return
    const { action } = conv.intent
    if (action.kind === 'log') {
      addLog(action.siteId, action.text)
      return showOutcome({ type: 'logged', logId: getState().logs[0].id })
    }
    const transfer = createTransfer(action.move)
    if (transfer) return showOutcome({ type: 'moved', transferId: transfer.id })
    toast(moveProblem(getState(), action.move) ?? 'The transfer could not be made.')
  }

  const record = async () => {
    clearTimers()
    setMicError(null)
    setView('recording')
    const result = await recorder.start()
    if (result.ok || result.reason === 'cancelled') return
    setConv(null)
    setView('idle')
    setMicError(MIC_ERRORS[result.reason])
  }

  const finishRecording = useCallback(async () => {
    const audio = await recorder.stop()
    if (audio) URL.revokeObjectURL(audio.url)
    // DEMO: o conteúdo do áudio não é analisado; usa a próxima frase de exemplo do assunto.
    const turn = turns.current[agentId] ?? 0
    turns.current[agentId] = turn + 1
    run(agent.transcripts[turn % agent.transcripts.length], 'voice')
  }, [recorder, agent, agentId])

  useEffect(() => {
    if (recorder.status === 'recording' && recorder.elapsed >= MAX_RECORDING_SECONDS) void finishRecording()
  }, [recorder.status, recorder.elapsed, finishRecording])

  const type = (prefill = '') => {
    clearTimers()
    if (view === 'recording') void recorder.cancel()
    setDraft(prefill)
    setView('typing')
  }

  const upgrade = () => {
    if (!conv) return
    setLevel('avancado')
    toast('Advanced level is on')
    run(conv.text, conv.source)
  }

  const views: Record<Exclude<View, 'results'>, () => React.ReactNode> = {
    agents: () => (
      <AgentPickerView
        onPick={(id) => {
          setAgentId(id)
          setView('idle')
        }}
        onLocked={(id) => {
          setLevel('avancado')
          setAgentId(id)
          setView('idle')
          toast('Advanced level is on')
        }}
        onClose={close}
      />
    ),
    idle: () => (
      <IdleView
        micError={micError}
        onMic={record}
        onType={() => type()}
        onAsk={(t) => run(t, 'text')}
        onAgents={() => setView('agents')}
        onHistory={() => setView('history')}
        onClose={close}
      />
    ),
    recording: () => (
      <RecordingView
        status={recorder.status}
        elapsed={recorder.elapsed}
        level={recorder.level}
        analyser={recorder.analyser}
        onDone={finishRecording}
        onType={() => type()}
        onCancel={reset}
      />
    ),
    typing: () => <TypingView initial={draft} onSubmit={(t) => run(t, 'text')} onMic={record} onBack={() => setView(conv?.outcome ? 'results' : 'idle')} />,
    processing: () =>
      conv && (
        <ProcessingView
          text={conv.text}
          source={conv.source}
          intent={conv.intent}
          onConfirm={confirm}
          onEdit={() => type(conv.text)}
          onRerecord={record}
          onAsk={(t) => run(t, 'text')}
          onUpgrade={upgrade}
          onCancel={reset}
        />
      ),
    history: () => (
      <HistoryView
        entries={history}
        onSelect={(e) => run(e.text, 'text')}
        onBack={() => setView('idle')}
      />
    ),
  }

  const theme = view === 'agents' ? AGENTS[0] : agent
  return (
    <AgentContext.Provider value={agent}>
      <AnimatePresence>
        {open && (
          <motion.div className="absolute inset-0 z-40" style={paletteVars(theme)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <LayoutGroup>
              {view === 'results' && conv?.outcome ? (
                <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="absolute inset-0">
                  <ResultsView
                    text={conv.text}
                    voice={conv.source === 'voice'}
                    outcome={conv.outcome}
                    responding={responding}
                    go={(screen) => {
                      close()
                      go(screen)
                    }}
                    onMic={record}
                    onType={() => type()}
                    onEnd={reset}
                  />
                </motion.div>
              ) : (
                <>
                  <div className="absolute inset-0 bg-black/60" onClick={view === 'idle' || view === 'agents' ? close : undefined} />
                  <motion.section
                    ref={card}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Assistant"
                    tabIndex={-1}
                    initial={{ y: -24, scale: 0.94 }}
                    animate={{ y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute left-1/2 top-[calc(var(--safe-top)+4px)] flex max-h-[calc(var(--screen-h)-var(--safe-top)-var(--safe-bottom)-8px)] w-[calc(100%-32px)] max-w-[352px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] outline-none"
                  >
                    <div className="no-scrollbar min-h-0 overflow-y-auto overscroll-contain p-2.5">
                      <AutoHeight>
                        <AnimatePresence mode="wait" initial={false}>
                          <ViewTransition key={view}>{views[view === 'results' ? 'idle' : view]()}</ViewTransition>
                        </AnimatePresence>
                      </AutoHeight>
                    </div>
                  </motion.section>
                </>
              )}
            </LayoutGroup>
          </motion.div>
        )}
      </AnimatePresence>
    </AgentContext.Provider>
  )
}
