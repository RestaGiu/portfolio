import { ChevronLeft, CircleCheck, MessageCircleMore, Mic } from 'lucide-react'
import type { ReactNode } from 'react'
import { TASKS, WORKSITES, siteById } from '../data/sites'
import { supplyById } from '../data/supplies'
import { TOOLS, toolById } from '../data/tools'
import { inline, dueLabel, formatQty, plural } from '../lib/format'
import type { Query } from '../lib/intents'
import { isLate, pendingTransfers, stockRows, toolTransit, useStore, type State } from '../lib/store'
import { LogCard, SiteCard, StockCard, TaskRow, ToolCard, TransferCard } from './cards'
import { Card, Empty, LinkButton, Pill, type Go } from './kit'
import { SharedMascot, VoiceDemoNote } from './AssistantViews'
import { OutlineButton, Panel, PrimaryButton } from './ui'

export type Outcome = { type: 'query'; query: Query } | { type: 'moved'; transferId: string } | { type: 'logged'; logId: string }

/** Resposta curta em texto + cartões. Lê o estado atual, então reflete mudanças feitas na própria tela. */
function answer(s: State, o: Outcome, go: Go): { say: string; body: ReactNode; more?: [string, () => void] } {
  if (o.type === 'moved') {
    const t = s.transfers.find((x) => x.id === o.transferId)
    if (!t) return { say: 'That transfer is no longer available.', body: null }
    const say = {
      transito: `Shipment logged. It only counts at ${siteById(t.to).short} once someone confirms receipt.`,
      recebida: `Received. ${siteById(t.to).short} is up to date.`,
      cancelada: `Shipment cancelled. The item stays at ${siteById(t.from).short}.`,
    }[t.status]
    return { say, body: <TransferCard transfer={t} />, more: ['View transfers', () => go({ name: 'transfers' })] }
  }
  if (o.type === 'logged') {
    const log = s.logs.find((x) => x.id === o.logId)
    return { say: 'Incident logged.', body: log && <LogCard log={log} />, more: ['View incidents', () => go({ name: 'logs' })] }
  }

  const q = o.query
  const site = 'siteId' in q && q.siteId ? siteById(q.siteId) : null
  const where = site ? ` at ${site.short}` : ''
  switch (q.kind) {
    case 'sites': {
      const list = WORKSITES.filter((x) => !site || x.id === site.id)
      const late = list.filter((x) => x.progress - x.planned < -3)
      const say = !list.length
        ? 'The depot is not a site, so it has no progress.'
        : site
          ? `${site.short} is ${site.progress}% complete, against ${site.planned}% planned. Current stage: ${site.stage.toLowerCase()}.`
          : late.length
            ? `${late.map((x) => x.short).join(' and ')} is behind plan. The others are on track.`
            : 'All sites are on track.'
      return { say, body: list.map((x) => <SiteCard key={x.id} site={x} onClick={() => go({ name: 'site', id: x.id })} />), more: ['View sites', () => go({ name: 'sites' })] }
    }
    case 'tasks': {
      const list = TASKS.filter((t) => !site || t.siteId === site.id)
      const open = list.filter((t) => !s.doneTasks.includes(t.id)).length
      return { say: open ? `${plural(open, 'open task', 'open tasks')} today${where}.` : `No open tasks today${where}.`, body: list.map((t) => <TaskRow key={t.id} task={t} />), more: ['View tasks', () => go({ name: 'tasks' })] }
    }
    case 'team': {
      const sites = site ? [site] : WORKSITES
      const people = sites.flatMap((x) => x.team.map((m) => ({ ...m, site: x.short })))
      const present = people.filter((m) => m.present).length
      return {
        say: `${present} of ${plural(people.length, 'person', 'people')} on site today${where}.`,
        body: people.map((m) => (
          <Card key={m.name}>
            <span className="flex items-center justify-between gap-3">
              <span>
                <span className="block text-[13.5px] font-semibold text-ink-900">{m.name}</span>
                <span className="mt-0.5 block text-[11.5px] text-ink-500">{m.role} · {m.site}</span>
              </span>
              <Pill tone={m.present ? 'ok' : 'neutral'}>{m.present ? 'Present' : 'Absent'}</Pill>
            </span>
          </Card>
        )),
      }
    }
    case 'logs': {
      const list = s.logs.filter((l) => !site || l.siteId === site.id)
      return { say: list.length ? `${plural(list.length, 'incident logged', 'incidents logged')}${where}.` : `No incidents${where}.`, body: list.map((l) => <LogCard key={l.id} log={l} />), more: ['View incidents', () => go({ name: 'logs' })] }
    }
    case 'supplies': {
      const rows = stockRows(s).filter((r) => (!site || r.siteId === site.id) && (!q.supplyId || r.supplyId === q.supplyId) && (!q.low || r.low))
      const low = rows.filter((r) => r.low)
      let say: string
      if (q.supplyId) {
        const { name } = supplyById(q.supplyId)
        const total = rows.reduce((n, r) => n + r.qty, 0)
        say = !rows.length
          ? `${name} is not tracked${where}.`
          : `${formatQty(q.supplyId, total)} of ${inline(name)}${site ? where : ' across all locations'}.${low.length ? ` Below minimum: ${low.map((r) => siteById(r.siteId).short).join(', ')}.` : ''}`
      } else if (q.low) say = low.length ? `${plural(low.length, 'material', 'materials')} below minimum${where}.` : `No materials below minimum${where}.`
      else say = `${plural(rows.length, 'stock item', 'stock items')}${where}, ${low.length} below minimum.`
      return { say, body: rows.map((r) => <StockCard key={r.siteId + r.supplyId} row={r} title={q.supplyId || !site ? 'site' : 'supply'} />), more: ['View materials', () => go({ name: 'supplies', low: q.low })] }
    }
    case 'tools': {
      const list = q.toolIds
        ? q.toolIds.map(toolById)
        : TOOLS.filter((t) => (!q.late || isLate(s, t.id)) && (!site || (s.tools[t.id].siteId === site.id && !toolTransit(s, t.id))))
      let say: string
      if (q.toolIds?.length === 1) {
        const [id] = q.toolIds
        const transit = toolTransit(s, id)
        const at = s.tools[id]
        say = transit
          ? `${toolById(id).name} left ${siteById(transit.from).short} for ${siteById(transit.to).short} and is waiting to be received.`
          : `${toolById(id).name} is at ${siteById(at.siteId).short} with ${at.holder}. ${dueLabel(at.due)}.`
      } else if (q.toolIds) say = `I found ${list.length} units. Here is where each one is.`
      else if (q.late) say = list.length ? `${plural(list.length, 'tool', 'tools')} with overdue returns${where}.` : `No overdue returns${where}.`
      else say = `${plural(list.length, 'tool', 'tools')}${where || ' in total'}.`
      return { say, body: list.map((t) => <ToolCard key={t.id} id={t.id} onClick={() => go({ name: 'tools', id: t.id })} />), more: ['View tools', () => go({ name: 'tools' })] }
    }
    case 'transfers': {
      const list = pendingTransfers(s)
      return { say: list.length ? `${plural(list.length, 'shipment is', 'shipments are')} waiting to be received.` : 'Nothing in transit right now.', body: list.map((t) => <TransferCard key={t.id} transfer={t} />), more: ['View transfers', () => go({ name: 'transfers' })] }
    }
  }
}

export function ResultsView(props: { text: string; voice: boolean; outcome: Outcome; responding: boolean; go: Go; onMic: () => void; onType: () => void; onEnd: () => void }) {
  const s = useStore()
  const { say, body, more } = answer(s, props.outcome, props.go)
  const cards = Array.isArray(body) ? body : body ? [body] : []
  return (
    <div className="flex h-full flex-col bg-white">
      <header className="flex items-center px-3 pb-2 pt-[calc(var(--safe-top)+4px)]">
        <button type="button" onClick={props.onEnd} aria-label="Back to the assistant" className="press grid size-11 place-items-center rounded-full text-ink-700 hover:bg-surface">
          <ChevronLeft size={22} strokeWidth={1.8} />
        </button>
        <p className="flex-1 pr-11 text-center text-[15px] font-medium text-ink-900">Assistant</p>
      </header>
      <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
        <p className="ml-10 w-fit max-w-full justify-self-end rounded-[18px] rounded-br-[6px] bg-surface px-4 py-2.5 text-[13px] leading-snug text-ink-700">{props.text}</p>
        {props.voice && <VoiceDemoNote className="ml-10 text-right" />}
        <Panel className="mt-3 flex items-center gap-4 py-5 pl-5 pr-5">
          <SharedMascot mood={props.responding ? 'speaking' : 'idle'} size={40} />
          <p role="status" className="min-w-0 flex-1 text-[14px] font-medium leading-snug text-ink-900">
            {props.outcome.type !== 'query' && <CircleCheck size={16} className="-mt-0.5 mr-1 inline text-[#286b3c]" />}
            {say}
          </p>
        </Panel>
        <div className="mt-4 flex flex-col gap-2.5">{cards.length ? cards : props.outcome.type === 'query' && <Empty>Nothing to show here.</Empty>}</div>
        {more && (
          <div className="mt-4 flex justify-center">
            <LinkButton onClick={more[1]}>{more[0]}</LinkButton>
          </div>
        )}
      </div>
      <div className="flex gap-2.5 border-t border-[#efedea] px-5 pb-[calc(var(--safe-bottom)+12px)] pt-3">
        <OutlineButton onClick={props.onType}>
          <MessageCircleMore size={16} strokeWidth={1.8} /> Type
        </OutlineButton>
        <PrimaryButton onClick={props.onMic}>
          <Mic size={16} /> Talk
        </PrimaryButton>
      </div>
    </div>
  )
}
