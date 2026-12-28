import type { SiteId } from './sites'

export type SupplyId = 'cimento' | 'argamassa' | 'areia' | 'bloco' | 'aco' | 'tubo'

export interface Supply {
  id: SupplyId
  name: string
  unit: [string, string]
  keys: string[]
  /** Estoque mínimo por local. Sem valor: o item não é usado ali. */
  min: Partial<Record<SiteId, number>>
}

export const SUPPLIES: Supply[] = [
  { id: 'cimento', name: 'Cement', unit: ['bag', 'bags'], keys: ['cement'], min: { jardim: 30, centro: 15, norte: 40, deposito: 50 } },
  { id: 'argamassa', name: 'Mortar', unit: ['bag', 'bags'], keys: ['mortar'], min: { jardim: 20, centro: 20, norte: 5, deposito: 20 } },
  { id: 'areia', name: 'Medium sand', unit: ['m³', 'm³'], keys: ['sand'], min: { jardim: 4, centro: 2, norte: 6 } },
  { id: 'bloco', name: 'Clay block', unit: ['block', 'blocks'], keys: ['block', 'blocks', 'brick', 'bricks'], min: { jardim: 800, norte: 300, deposito: 500 } },
  { id: 'aco', name: '10 mm rebar', unit: ['bar', 'bars'], keys: ['rebar', 'rebars', 'steel'], min: { jardim: 20, norte: 60, deposito: 40 } },
  { id: 'tubo', name: '100 mm PVC pipe', unit: ['pipe', 'pipes'], keys: ['pipe', 'pipes', 'pvc'], min: { centro: 12, deposito: 10 } },
]

export const supplyById = (id: SupplyId) => SUPPLIES.find((s) => s.id === id)!

export type Stock = Record<SiteId, Partial<Record<SupplyId, number>>>

export const STOCK_SEED: Stock = {
  jardim: { cimento: 12, argamassa: 34, areia: 5, bloco: 620, aco: 26 },
  centro: { cimento: 22, argamassa: 28, areia: 3, tubo: 9 },
  norte: { cimento: 58, argamassa: 6, areia: 8, bloco: 400, aco: 95 },
  deposito: { cimento: 120, argamassa: 45, bloco: 1500, aco: 70, tubo: 30 },
}
