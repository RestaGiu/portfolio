import { AnimatePresence } from 'motion/react'
import { ArrowLeftRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { SITES, TASKS, WORKSITES, siteById, type SiteId } from '../data/sites'
import { SUPPLIES } from '../data/supplies'
import { TOOLS, toolById, type ToolId } from '../data/tools'
import { dueLabel, plural, relativeTime } from '../lib/format'
import { addLog, isLate, lateTools, pendingTransfers, stockRows, toolTransit, useStore } from '../lib/store'
import { LogCard, SiteCard, StockCard, TaskRow, ToolCard, TransferCard } from './cards'
import { Card, Chips, Empty, Field, Pill, ScreenShell, Section, Sheet, SmallButton, fieldClass, type Go } from './kit'
import { TransferFlow } from './TransferFlow'
import { useToast } from './ui'

const AddButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="press flex h-10 shrink-0 items-center gap-1 rounded-full bg-brand-600 pl-3 pr-4 text-[12.5px] font-medium text-white hover:bg-brand-500">
    <Plus size={16} /> {label}
  </button>
)

export function LogSheet({ siteId = 'jardim', onClose }: { siteId?: SiteId; onClose: () => void }) {
  const toast = useToast()
  const [site, setSite] = useState(siteId)
  const [text, setText] = useState('')
  return (
    <Sheet title="Log an incident" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          addLog(site, text.trim())
          toast(`Incident logged at ${siteById(site).short}`)
          onClose()
        }}
      >
        <Field label="Site">
          <select className={fieldClass} value={site} onChange={(e) => setSite(e.target.value as SiteId)}>
            {WORKSITES.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </select>
        </Field>
        <Field label="What happened?">
          <textarea className={`${fieldClass} h-28 resize-none py-3`} value={text} onChange={(e) => setText(e.target.value)} placeholder="E.g. rain stopped the masonry at 3 pm" />
        </Field>
        <div className="mt-5 flex gap-2.5">
          <SmallButton onClick={onClose}>Cancel</SmallButton>
          <button type="submit" disabled={!text.trim()} className="press h-10 flex-1 rounded-full bg-brand-600 text-[12.5px] font-medium text-white disabled:bg-[#dedbd6] disabled:text-ink-500">
            Log incident
          </button>
        </div>
      </form>
    </Sheet>
  )
}

export const SitesView = ({ go }: { go: Go }) => (
  <ScreenShell title="Sites" hint="The mark on each bar shows the progress planned for today.">
    <div className="flex flex-col gap-3">
      {WORKSITES.map((x) => (
        <SiteCard key={x.id} site={x} onClick={() => go({ name: 'site', id: x.id })} />
      ))}
    </div>
  </ScreenShell>
)

export function SiteView({ id, onBack, go }: { id: SiteId; onBack: () => void; go: Go }) {
  const s = useStore()
  const site = siteById(id)
  const [logging, setLogging] = useState(false)
  const tasks = TASKS.filter((t) => t.siteId === id)
  const logs = s.logs.filter((l) => l.siteId === id)
  const low = stockRows(s).filter((r) => r.siteId === id && r.low)
  const tools = TOOLS.filter((t) => s.tools[t.id].siteId === id && !toolTransit(s, t.id))
  return (
    <>
      <ScreenShell title={site.name} hint={site.address} onBack={onBack}>
        <SiteCard site={site} />
        <Section title="Today's tasks">
          <div className="flex flex-col gap-2">
            {tasks.map((t) => (
              <TaskRow key={t.id} task={t} showSite={false} />
            ))}
          </div>
        </Section>
        {s.level === 'avancado' && (
          <>
            <Section title="Materials below minimum">
              <div className="flex flex-col gap-2.5">
                {low.length ? low.map((r) => <StockCard key={r.supplyId} row={r} title="supply" />) : <Empty>No materials below minimum.</Empty>}
              </div>
            </Section>
            <Section title="Tools at this site">
              <div className="flex flex-col gap-2.5">
                {tools.length ? tools.map((t) => <ToolCard key={t.id} id={t.id} onClick={() => go({ name: 'tools', id: t.id })} />) : <Empty>No tools recorded here.</Empty>}
              </div>
            </Section>
          </>
        )}
        <Section title="Team">
          <Card className="!py-1.5">
            {site.team.map((m) => (
              <div key={m.name} className="flex min-h-12 items-center justify-between gap-3 border-b border-[#efedea] py-2 last:border-0">
                <span>
                  <span className="block text-[13px] font-medium text-ink-900">{m.name}</span>
                  <span className="block text-[11.5px] text-ink-500">{m.role}</span>
                </span>
                <Pill tone={m.present ? 'ok' : 'neutral'}>{m.present ? 'Present' : 'Absent'}</Pill>
              </div>
            ))}
          </Card>
        </Section>
        <Section title="Incidents" action={<AddButton label="Log" onClick={() => setLogging(true)} />}>
          <div className="flex flex-col gap-2.5">{logs.length ? logs.map((l) => <LogCard key={l.id} log={l} />) : <Empty>Nothing logged at this site.</Empty>}</div>
        </Section>
      </ScreenShell>
      <AnimatePresence>{logging && <LogSheet siteId={id} onClose={() => setLogging(false)} />}</AnimatePresence>
    </>
  )
}

export function TasksView() {
  const { doneTasks } = useStore()
  return (
    <ScreenShell title="Today's tasks" hint={`${doneTasks.length} of ${TASKS.length} done`}>
      <div className="flex flex-col gap-2">
        {TASKS.map((t) => (
          <TaskRow key={t.id} task={t} />
        ))}
      </div>
    </ScreenShell>
  )
}

export function LogsView() {
  const { logs } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <>
      <ScreenShell title="Incidents" hint="What did not go to plan at each site." action={<AddButton label="Log" onClick={() => setOpen(true)} />}>
        <div className="flex flex-col gap-2.5">{logs.map((l) => <LogCard key={l.id} log={l} />)}</div>
      </ScreenShell>
      <AnimatePresence>{open && <LogSheet onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

export function SuppliesView({ low: startLow = false, go }: { low?: boolean; go: Go }) {
  const s = useStore()
  const [filter, setFilter] = useState<'low' | 'all' | SiteId>(startLow ? 'low' : 'all')
  const [moving, setMoving] = useState(false)
  const rows = stockRows(s).filter((r) => (filter === 'all' ? true : filter === 'low' ? r.low : r.siteId === filter))
  return (
    <>
      <ScreenShell title="Materials" hint="Stock by location, excluding what is in transit." action={<AddButton label="Transfer" onClick={() => setMoving(true)} />}>
        <Chips label="Filter materials" value={filter} onChange={setFilter} options={[['all', 'All'], ['low', 'Below minimum'], ...SITES.map((x) => [x.id, x.short] as [SiteId, string])]} />
        {filter === 'all' || filter === 'low' ? (
          SUPPLIES.filter((p) => rows.some((r) => r.supplyId === p.id)).map((p) => (
            <Section key={p.id} title={p.name}>
              <div className="flex flex-col gap-2">{rows.filter((r) => r.supplyId === p.id).map((r) => <StockCard key={r.siteId} row={r} title="site" />)}</div>
            </Section>
          ))
        ) : (
          <div className="mt-5 flex flex-col gap-2">{rows.map((r) => <StockCard key={r.supplyId} row={r} title="supply" />)}</div>
        )}
        {!rows.length && <div className="mt-5"><Empty>No materials below minimum.</Empty></div>}
      </ScreenShell>
      <AnimatePresence>{moving && <TransferFlow onClose={() => setMoving(false)} onDone={() => go({ name: 'transfers' })} />}</AnimatePresence>
    </>
  )
}

export function ToolsView({ id, go }: { id?: ToolId; go: Go }) {
  const s = useStore()
  const [filter, setFilter] = useState<'all' | 'late' | SiteId>('all')
  const [open, setOpen] = useState<ToolId | null>(id ?? null)
  const [moving, setMoving] = useState<ToolId | null>(null)
  const list = TOOLS.filter((t) => (filter === 'all' ? true : filter === 'late' ? isLate(s, t.id) : s.tools[t.id].siteId === filter && !toolTransit(s, t.id)))
  return (
    <>
      <ScreenShell title="Tools" hint="Location and holder as of the last receipt.">
        <Chips label="Filter tools" value={filter} onChange={setFilter} options={[['all', 'All'], ['late', `Overdue (${lateTools(s).length})`], ...SITES.map((x) => [x.id, x.short] as [SiteId, string])]} />
        <div className="mt-5 flex flex-col gap-2.5">{list.length ? list.map((t) => <ToolCard key={t.id} id={t.id} onClick={() => setOpen(t.id)} />) : <Empty>No tools here.</Empty>}</div>
      </ScreenShell>
      <AnimatePresence>
        {open && (
          <Sheet key="detail" title={toolById(open).name} onClose={() => setOpen(null)}>
            <p className="text-[12px] text-ink-500">{toolById(open).code}</p>
            <div className="mt-4 rounded-[16px] bg-surface p-4">
              <p className="text-[13.5px] font-semibold text-ink-900">{toolTransit(s, open) ? `In transit to ${siteById(toolTransit(s, open)!.to).name}` : siteById(s.tools[open].siteId).name}</p>
              <p className="mt-1 text-[12.5px] text-ink-700">{toolTransit(s, open) ? 'Waiting for receipt to be confirmed' : `With ${s.tools[open].holder} · ${dueLabel(s.tools[open].due)}`}</p>
            </div>
            <h3 className="mt-5 text-[13px] font-semibold text-ink-900">History</h3>
            <ol className="mt-2 border-l border-[#dedbd6] pl-4">
              {s.tools[open].history.map((h, i) => (
                <li key={i} className="relative py-1.5 text-[12.5px] text-ink-700 before:absolute before:-left-[20.5px] before:top-[13px] before:size-2 before:rounded-full before:bg-brand-600">
                  {h.text} <span className="text-ink-500">· {relativeTime(h.at)}</span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex">
              {toolTransit(s, open) ? (
                <SmallButton solid onClick={() => go({ name: 'transfers' })}>View transfer</SmallButton>
              ) : (
                <SmallButton
                  solid
                  onClick={() => {
                    setMoving(open)
                    setOpen(null)
                  }}
                >
                  <ArrowLeftRight size={15} /> Transfer
                </SmallButton>
              )}
            </div>
          </Sheet>
        )}
        {moving && <TransferFlow key="move" toolId={moving} onClose={() => setMoving(null)} onDone={() => go({ name: 'transfers' })} />}
      </AnimatePresence>
    </>
  )
}

export function TransfersView() {
  const s = useStore()
  const [moving, setMoving] = useState(false)
  const pending = pendingTransfers(s)
  const closed = s.transfers.filter((t) => t.status !== 'transito')
  return (
    <>
      <ScreenShell title="Transfers" hint={`${plural(pending.length, 'shipment', 'shipments')} waiting to be received`} action={<AddButton label="New" onClick={() => setMoving(true)} />}>
        <div className="flex flex-col gap-2.5">{pending.length ? pending.map((t) => <TransferCard key={t.id} transfer={t} />) : <Empty>Nothing in transit right now.</Empty>}</div>
        {closed.length > 0 && (
          <Section title="Closed">
            <div className="flex flex-col gap-2.5">{closed.map((t) => <TransferCard key={t.id} transfer={t} />)}</div>
          </Section>
        )}
      </ScreenShell>
      <AnimatePresence>{moving && <TransferFlow onClose={() => setMoving(false)} onDone={() => setMoving(false)} />}</AnimatePresence>
    </>
  )
}
