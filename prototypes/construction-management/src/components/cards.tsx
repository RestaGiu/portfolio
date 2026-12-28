import { ArrowRight, Check, Circle, CircleCheck, Undo2 } from 'lucide-react'
import { siteById, type Site, type Task } from '../data/sites'
import { supplyById } from '../data/supplies'
import { toolById, type ToolId } from '../data/tools'
import type { Transfer } from '../data/transfers'
import { dueLabel, formatQty, itemLabel, relativeTime } from '../lib/format'
import { cancelTransfer, isLate, receiveTransfer, toggleTask, toolTransit, useStore, type LogEntry, type StockRow } from '../lib/store'
import { Card, Pill, Progress, SmallButton } from './kit'
import { useToast } from './ui'

/** Cartões usados tanto nas telas do app quanto nas respostas do assistente. */
export function SiteCard({ site, onClick }: { site: Site; onClick?: () => void }) {
  const gap = site.progress - site.planned
  return (
    <Card onClick={onClick}>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[14.5px] font-semibold leading-tight text-ink-900">{site.name}</span>
          <span className="mt-1 block text-[12px] text-ink-500">{site.stage}</span>
        </span>
        <Pill tone={gap < -3 ? 'danger' : 'ok'}>{gap < -3 ? 'Behind' : 'On track'}</Pill>
      </span>
      <span className="mb-2 mt-4 flex justify-between text-[12px] text-ink-700">
        <span className="font-semibold tabular-nums">{site.progress}% complete</span>
        <span className="tabular-nums text-ink-500">planned {site.planned}%</span>
      </span>
      <Progress value={site.progress} planned={site.planned} label={`${site.name} progress`} />
    </Card>
  )
}

export function TaskRow({ task, showSite = true }: { task: Task; showSite?: boolean }) {
  const done = useStore().doneTasks.includes(task.id)
  return (
    <button type="button" role="checkbox" aria-checked={done} onClick={() => toggleTask(task.id)} className="press flex min-h-14 w-full items-center gap-3 rounded-[16px] bg-surface px-4 py-3 text-left">
      {done ? <CircleCheck size={21} className="shrink-0 text-[#286b3c]" /> : <Circle size={21} className="shrink-0 text-ink-400" strokeWidth={1.6} />}
      <span className="min-w-0 flex-1">
        <span className={`block text-[13px] font-medium leading-snug ${done ? 'text-ink-500 line-through' : 'text-ink-900'}`}>{task.title}</span>
        <span className="mt-0.5 block text-[11.5px] text-ink-500">
          {showSite && `${siteById(task.siteId).short} · `}
          {task.owner}
        </span>
      </span>
      <span className="text-[12px] tabular-nums text-ink-500">{task.time}</span>
    </button>
  )
}

export const LogCard = ({ log }: { log: LogEntry }) => (
  <Card>
    <span className="block text-[13px] leading-snug text-ink-900">{log.text}</span>
    <span className="mt-1.5 block text-[11.5px] text-ink-500">
      {siteById(log.siteId).short} · {relativeTime(log.at)}
    </span>
  </Card>
)

export function StockCard({ row, title }: { row: StockRow; title: 'supply' | 'site' }) {
  const supply = supplyById(row.supplyId)
  return (
    <Card>
      <span className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold leading-tight text-ink-900">{title === 'supply' ? supply.name : siteById(row.siteId).name}</span>
          <span className="mt-1 block text-[11.5px] text-ink-500">
            {title === 'site' ? supply.name : siteById(row.siteId).short} · minimum {row.min.toLocaleString('en')}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-[14px] font-semibold tabular-nums text-ink-900">{formatQty(row.supplyId, row.qty)}</span>
          {row.low && <Pill tone="danger">Below minimum</Pill>}
        </span>
      </span>
    </Card>
  )
}

export function ToolCard({ id, onClick }: { id: ToolId; onClick?: () => void }) {
  const s = useStore()
  const tool = toolById(id)
  const at = s.tools[id]
  const transit = toolTransit(s, id)
  return (
    <Card onClick={onClick}>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold leading-tight text-ink-900">{tool.name}</span>
          <span className="mt-0.5 block text-[11px] text-ink-500">{tool.code}</span>
        </span>
        {transit ? <Pill tone="warn">In transit</Pill> : isLate(s, id) ? <Pill tone="danger">Overdue</Pill> : at.siteId === 'deposito' ? <Pill tone="ok">Available</Pill> : <Pill tone="neutral">In use</Pill>}
      </span>
      <span className="mt-3 block text-[12.5px] text-ink-700">
        {transit ? `From ${siteById(transit.from).short} to ${siteById(transit.to).short}` : `${siteById(at.siteId).name} · with ${at.holder}`}
      </span>
      <span className="mt-0.5 block text-[11.5px] text-ink-500">{transit ? `Left ${relativeTime(transit.createdAt)}` : dueLabel(at.due)}</span>
    </Card>
  )
}

const STATUS = { transito: ['warn', 'In transit'], recebida: ['ok', 'Received'], cancelada: ['neutral', 'Cancelled'] } as const

export function TransferCard({ transfer: t }: { transfer: Transfer }) {
  const toast = useToast()
  const [tone, label] = STATUS[t.status]
  return (
    <Card>
      <span className="flex items-start justify-between gap-3">
        <span className="text-[13.5px] font-semibold leading-tight text-ink-900">{itemLabel(t.item)}</span>
        <Pill tone={tone}>{label}</Pill>
      </span>
      <span className="mt-2 flex items-center gap-1.5 text-[12.5px] text-ink-700">
        {siteById(t.from).short} <ArrowRight size={13} aria-label="to" /> {siteById(t.to).short}
        <span className="ml-auto text-[11.5px] text-ink-500">{relativeTime(t.closedAt ?? t.createdAt)}</span>
      </span>
      {t.status === 'transito' && (
        <span className="mt-3.5 flex gap-2">
          <SmallButton
            onClick={() => {
              cancelTransfer(t.id)
              toast('Shipment cancelled. The item is back at its origin.')
            }}
          >
            <Undo2 size={14} /> Cancel
          </SmallButton>
          <SmallButton
            solid
            onClick={() => {
              receiveTransfer(t.id)
              toast(`Receipt confirmed at ${siteById(t.to).short}`)
            }}
          >
            <Check size={14} /> Received
          </SmallButton>
        </span>
      )}
    </Card>
  )
}
