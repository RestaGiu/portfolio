export type SiteId = 'jardim' | 'centro' | 'norte' | 'deposito'

export interface Member {
  name: string
  role: string
  present: boolean
}

export interface Site {
  id: SiteId
  name: string
  /** Nome curto, usado em listas e frases. */
  short: string
  /** O depósito guarda insumos e ferramentas, mas não é uma obra. */
  type: 'obra' | 'deposito'
  address: string
  stage: string
  progress: number
  /** Avanço previsto para a data, em %. */
  planned: number
  team: Member[]
  /** Como a obra pode ser citada em um pedido (sem acento, minúsculas). */
  aliases: string[]
}

export const SITES: Site[] = [
  {
    id: 'jardim',
    name: 'Garden Residences',
    short: 'Garden',
    type: 'obra',
    address: '120 Acacia Street',
    stage: 'Second-floor masonry',
    progress: 46,
    planned: 52,
    team: [
      { name: 'Osvaldo Reis', role: 'Site foreman', present: true },
      { name: 'Jonas Prado', role: 'Bricklayer', present: true },
      { name: 'Davi Moura', role: 'Bricklayer', present: true },
      { name: 'Caio Teles', role: 'Labourer', present: false },
    ],
    aliases: ['garden'],
  },
  {
    id: 'centro',
    name: 'Downtown Tower',
    short: 'Downtown',
    type: 'obra',
    address: '845 Main Avenue',
    stage: 'Plumbing installation',
    progress: 71,
    planned: 70,
    team: [
      { name: 'Neide Farias', role: 'Site supervisor', present: true },
      { name: 'Ivan Castro', role: 'Plumber', present: true },
      { name: 'Túlio Ramos', role: 'Electrician', present: true },
    ],
    aliases: ['downtown'],
  },
  {
    id: 'norte',
    name: 'North Logistics Hub',
    short: 'North',
    type: 'obra',
    address: 'North Road, km 8',
    stage: 'Foundations',
    progress: 18,
    planned: 20,
    team: [
      { name: 'Hélio Bastos', role: 'Site foreman', present: true },
      { name: 'Rui Neves', role: 'Steel fixer', present: true },
      { name: 'Edson Lira', role: 'Labourer', present: true },
    ],
    aliases: ['north'],
  },
  {
    id: 'deposito',
    name: 'Central depot',
    short: 'Depot',
    type: 'deposito',
    address: '30 Commerce Street',
    stage: '',
    progress: 0,
    planned: 0,
    team: [{ name: 'Sílvia Rocha', role: 'Storekeeper', present: true }],
    aliases: ['depot', 'storeroom'],
  },
]

export const WORKSITES = SITES.filter((s) => s.type === 'obra')
export const siteById = (id: SiteId) => SITES.find((s) => s.id === id)!

export interface Task {
  id: string
  siteId: SiteId
  title: string
  owner: string
  time: string
}

export const TASKS: Task[] = [
  { id: 't1', siteId: 'jardim', title: 'Check the masonry is plumb', owner: 'Osvaldo Reis', time: '08:30' },
  { id: 't2', siteId: 'norte', title: 'Approve the footing rebar', owner: 'Hélio Bastos', time: '09:00' },
  { id: 't3', siteId: 'centro', title: 'Third-floor leak test', owner: 'Ivan Castro', time: '10:30' },
  { id: 't4', siteId: 'jardim', title: 'Receive the block delivery', owner: 'Jonas Prado', time: '14:00' },
  { id: 't5', siteId: 'centro', title: 'Run the rooftop conduits', owner: 'Túlio Ramos', time: '15:30' },
]
