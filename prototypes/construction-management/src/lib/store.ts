import { useSyncExternalStore } from 'react'
import type { AgentId } from '../data/agents'
import { SITES, siteById, type SiteId } from '../data/sites'
import { STOCK_SEED, SUPPLIES, supplyById, type Stock, type SupplyId } from '../data/supplies'
import { TOOLS, toolById, toolSeed, type ToolId, type ToolState } from '../data/tools'
import { transferSeed, type Item, type Transfer } from '../data/transfers'
import { formatQty, inline } from './format'

/** Estado da demonstração. Fica só neste navegador (localStorage). */
export type Level = 'basico' | 'avancado'

export interface LogEntry {
  id: string
  siteId: SiteId
  text: string
  at: number
}

export interface HistoryEntry {
  id: string
  agent: AgentId
  text: string
  at: number
}

export interface State {
  level: Level
  stock: Stock
  tools: Record<ToolId, ToolState>
  transfers: Transfer[]
  doneTasks: string[]
  logs: LogEntry[]
  history: HistoryEntry[]
}

const KEY = 'construction-management:v1'
const DAY = 86_400_000
const uid = () => Math.random().toString(36).slice(2, 10)

const seed = (): State => {
  const now = Date.now()
  return {
    level: 'basico',
    stock: structuredClone(STOCK_SEED),
    tools: toolSeed(now),
    transfers: transferSeed(now),
    doneTasks: ['t1'],
    logs: [{ id: 'l1', siteId: 'centro', text: 'Second-floor valve replaced. Test repeated with no leaks.', at: now - 20 * 3_600_000 }],
    history: [],
  }
}

function load(): State {
  const base = seed()
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as State | null
    const complete = saved && (Object.keys(base) as (keyof State)[]).every((k) => typeof saved[k] === typeof base[k] && saved[k] !== null)
    return complete ? saved : base
  } catch {
    return base
  }
}

let state = load()
const listeners = new Set<() => void>()

function commit(next: Partial<State>) {
  state = { ...state, ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // armazenamento indisponível: a demonstração segue em memória
  }
  listeners.forEach((l) => l())
}

export const getState = () => state
export const useStore = () =>
  useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, getState)

// ------------------------------------------------------------------ consultas
export interface StockRow {
  siteId: SiteId
  supplyId: SupplyId
  qty: number
  min: number
  low: boolean
}

export const stockRows = (s: State): StockRow[] =>
  SITES.flatMap(({ id: siteId }) =>
    SUPPLIES.filter((p) => p.min[siteId] !== undefined || s.stock[siteId][p.id] !== undefined).map((p) => {
      const qty = s.stock[siteId][p.id] ?? 0
      const min = p.min[siteId] ?? 0
      return { siteId, supplyId: p.id, qty, min, low: qty < min }
    }),
  )

export const pendingTransfers = (s: State) => s.transfers.filter((t) => t.status === 'transito')
export const toolTransit = (s: State, id: ToolId) => pendingTransfers(s).find((t) => t.item.kind === 'tool' && t.item.id === id)
export const isLate = (s: State, id: ToolId) => {
  const { due } = s.tools[id]
  return due !== null && due < Date.now() && !toolTransit(s, id)
}
export const lateTools = (s: State) => TOOLS.filter((t) => isLate(s, t.id))

export interface Move {
  item: Item
  from: SiteId
  to: SiteId
}

/** Motivo para não permitir a transferência, ou null. Vale para o assistente e para o formulário. */
export function moveProblem(s: State, { item, from, to }: Move): string | null {
  if (from === to) return 'Origin and destination are the same place.'
  if (item.kind === 'tool') {
    const transit = toolTransit(s, item.id)
    if (transit) return `${toolById(item.id).name} is already in transit to ${siteById(transit.to).short}.`
    const at = s.tools[item.id].siteId
    if (at !== from) return `${toolById(item.id).name} is at ${siteById(at).short}, not at ${siteById(from).short}.`
    return null
  }
  if (!Number.isFinite(item.qty) || item.qty <= 0) return 'Enter a quantity greater than zero.'
  if (item.id !== 'areia' && !Number.isInteger(item.qty)) return `Enter a whole number of ${supplyById(item.id).unit[1]}.`
  const has = s.stock[from][item.id] ?? 0
  if (item.qty > has) return `Not enough ${inline(supplyById(item.id).name)}: ${siteById(from).short} has ${formatQty(item.id, has)}.`
  return null
}

/** Aviso que não impede o envio. */
export function moveWarning(s: State, { item, from }: Move): string | null {
  if (item.kind === 'tool') return null
  const left = (s.stock[from][item.id] ?? 0) - item.qty
  const min = supplyById(item.id).min[from] ?? 0
  return left < min ? `${siteById(from).short} will have ${formatQty(item.id, left)} left, below the minimum of ${min.toLocaleString('en')}.` : null
}

// ------------------------------------------------------------------ ações
const addStock = (stock: Stock, site: SiteId, id: SupplyId, delta: number): Stock => ({
  ...stock,
  [site]: { ...stock[site], [id]: Math.round(((stock[site][id] ?? 0) + delta) * 100) / 100 },
})

export const setLevel = (level: Level) => commit({ level })
export const resetDemo = () => commit({ ...seed(), level: state.level })
export const toggleTask = (id: string) =>
  commit({ doneTasks: state.doneTasks.includes(id) ? state.doneTasks.filter((t) => t !== id) : [...state.doneTasks, id] })
export const addLog = (siteId: SiteId, text: string) => commit({ logs: [{ id: uid(), siteId, text, at: Date.now() }, ...state.logs] })
export const pushHistory = (agent: AgentId, text: string) =>
  commit({ history: [{ id: uid(), agent, text, at: Date.now() }, ...state.history.filter((h) => h.text !== text)].slice(0, 12) })

export function createTransfer(move: Move): Transfer | null {
  if (moveProblem(state, move)) return null
  const transfer: Transfer = { id: uid(), ...move, status: 'transito', createdAt: Date.now() }
  commit({
    transfers: [transfer, ...state.transfers],
    ...(move.item.kind === 'supply' ? { stock: addStock(state.stock, move.from, move.item.id, -move.item.qty) } : {}),
  })
  return transfer
}

const close = (t: Transfer, status: 'recebida' | 'cancelada') =>
  state.transfers.map((x) => (x.id === t.id ? { ...x, status, closedAt: Date.now() } : x))

export function receiveTransfer(id: string) {
  const t = pendingTransfers(state).find((x) => x.id === id)
  if (!t) return
  const transfers = close(t, 'recebida')
  if (t.item.kind === 'supply') return commit({ transfers, stock: addStock(state.stock, t.to, t.item.id, t.item.qty) })
  const now = Date.now()
  const site = siteById(t.to)
  const holder = site.team[0].name
  const prev = state.tools[t.item.id]
  commit({
    transfers,
    tools: {
      ...state.tools,
      [t.item.id]: {
        siteId: t.to,
        holder,
        due: site.type === 'deposito' ? null : now + 14 * DAY,
        history: [
          { at: now, text: `Received at ${site.short} by ${holder}` },
          { at: t.createdAt, text: `Left ${siteById(t.from).short}` },
          ...prev.history,
        ],
      },
    },
  })
}

export function cancelTransfer(id: string) {
  const t = pendingTransfers(state).find((x) => x.id === id)
  if (!t) return
  commit({
    transfers: close(t, 'cancelada'),
    ...(t.item.kind === 'supply' ? { stock: addStock(state.stock, t.from, t.item.id, t.item.qty) } : {}),
  })
}
