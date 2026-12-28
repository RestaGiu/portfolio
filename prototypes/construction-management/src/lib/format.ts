import { supplyById, type SupplyId } from '../data/supplies'
import { toolById } from '../data/tools'
import type { Item } from '../data/transfers'

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const formatQty = (id: SupplyId, qty: number) => {
  const { unit } = supplyById(id)
  return `${qty.toLocaleString('en')} ${unit[qty === 1 ? 0 : 1]}`
}

/** Nome no meio de uma frase: "cement", "100 mm PVC pipe". */
export const inline = (name: string) => name[0].toLowerCase() + name.slice(1)

export const itemName = (item: Item) => (item.kind === 'tool' ? toolById(item.id).name : supplyById(item.id).name)

export const itemLabel = (item: Item) =>
  item.kind === 'tool' ? toolById(item.id).name : `${supplyById(item.id).name} · ${formatQty(item.id, item.qty)}`

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function relativeTime(ts: number, now = Date.now()) {
  const min = Math.round((now - ts) / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} h ago`
  return `${plural(Math.round(h / 24), 'day', 'days')} ago`
}

export function dueLabel(due: number | null, now = Date.now()) {
  if (due === null) return 'Available at the depot'
  const days = Math.round((due - now) / 86_400_000)
  if (due < now) return `Return ${plural(Math.max(1, -days), 'day', 'days')} overdue`
  return days < 1 ? 'Return today' : `Return in ${plural(days, 'day', 'days')}`
}

export const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
