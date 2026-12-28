import type { SiteId } from './sites'

export type ToolId = 'bt1' | 'bt2' | 'mr1' | 'fi1' | 'sm1' | 'an1' | 'nl1' | 'cp1'

export interface ToolInfo {
  id: ToolId
  code: string
  name: string
  keys: string[]
  /** Termos que distinguem a unidade quando há mais de uma igual. */
  exact: string[]
}

export const TOOLS: ToolInfo[] = [
  { id: 'bt1', code: 'CM-01', name: 'Concrete mixer 400 L', keys: ['mixer', 'mixers', 'cm-01'], exact: ['400', 'cm-01'] },
  { id: 'bt2', code: 'CM-02', name: 'Concrete mixer 150 L', keys: ['mixer', 'mixers', 'cm-02'], exact: ['150', 'cm-02'] },
  { id: 'mr1', code: 'JH-01', name: 'Jackhammer', keys: ['jackhammer', 'jack hammer', 'breaker', 'jh-01'], exact: [] },
  { id: 'fi1', code: 'HD-01', name: 'Hammer drill', keys: ['drill', 'hd-01'], exact: [] },
  { id: 'sm1', code: 'TS-01', name: 'Tile saw', keys: ['tile saw', 'the saw', 'ts-01'], exact: [] },
  { id: 'an1', code: 'SC-01', name: 'Tube scaffold', keys: ['scaffold', 'scaffolds', 'scaffolding', 'sc-01'], exact: [] },
  { id: 'nl1', code: 'LL-01', name: 'Laser level', keys: ['laser', 'll-01'], exact: [] },
  { id: 'cp1', code: 'PC-01', name: 'Plate compactor', keys: ['compactor', 'pc-01'], exact: [] },
]

export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!

export interface ToolEvent {
  at: number
  text: string
}

export interface ToolState {
  siteId: SiteId
  holder: string
  /** Data combinada para devolver ao depósito. */
  due: number | null
  history: ToolEvent[]
}

const DAY = 86_400_000

/** Datas relativas ao primeiro acesso, para a demonstração não envelhecer. */
export const toolSeed = (now: number): Record<ToolId, ToolState> => {
  const at = (days: number, text: string): ToolEvent => ({ at: now - days * DAY, text })
  return {
    bt1: { siteId: 'jardim', holder: 'Osvaldo Reis', due: now + 6 * DAY, history: [at(9, 'Received at Garden by Osvaldo Reis'), at(10, 'Left Depot')] },
    bt2: { siteId: 'norte', holder: 'Hélio Bastos', due: now + 12 * DAY, history: [at(4, 'Received at North by Hélio Bastos'), at(4, 'Left Depot')] },
    mr1: { siteId: 'centro', holder: 'Neide Farias', due: now - 3 * DAY, history: [at(17, 'Received at Downtown by Neide Farias'), at(18, 'Left Garden')] },
    fi1: { siteId: 'centro', holder: 'Túlio Ramos', due: now + 2 * DAY, history: [at(8, 'Received at Downtown by Túlio Ramos')] },
    sm1: { siteId: 'jardim', holder: 'Jonas Prado', due: now - 1 * DAY, history: [at(12, 'Received at Garden by Jonas Prado')] },
    an1: { siteId: 'jardim', holder: 'Osvaldo Reis', due: now + 20 * DAY, history: [at(15, 'Received at Garden by Osvaldo Reis')] },
    nl1: { siteId: 'deposito', holder: 'Sílvia Rocha', due: null, history: [at(2, 'Returned to Depot'), at(21, 'Received at North by Hélio Bastos')] },
    cp1: { siteId: 'deposito', holder: 'Sílvia Rocha', due: null, history: [at(5, 'Returned to Depot')] },
  }
}
