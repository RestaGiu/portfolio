import type { SiteId } from './sites'
import type { SupplyId } from './supplies'
import type { ToolId } from './tools'

export type Item = { kind: 'supply'; id: SupplyId; qty: number } | { kind: 'tool'; id: ToolId }

export interface Transfer {
  id: string
  item: Item
  from: SiteId
  to: SiteId
  /** O saldo sai da origem no envio e só entra no destino quando alguém confirma o recebimento. */
  status: 'transito' | 'recebida' | 'cancelada'
  createdAt: number
  closedAt?: number
}

const HOUR = 3_600_000

export const transferSeed = (now: number): Transfer[] => [
  { id: 'tr1', item: { kind: 'tool', id: 'cp1' }, from: 'deposito', to: 'norte', status: 'transito', createdAt: now - 2 * HOUR },
  { id: 'tr2', item: { kind: 'supply', id: 'tubo', qty: 10 }, from: 'deposito', to: 'centro', status: 'transito', createdAt: now - 5 * HOUR },
  { id: 'tr3', item: { kind: 'supply', id: 'aco', qty: 40 }, from: 'deposito', to: 'norte', status: 'recebida', createdAt: now - 50 * HOUR, closedAt: now - 47 * HOUR },
]
