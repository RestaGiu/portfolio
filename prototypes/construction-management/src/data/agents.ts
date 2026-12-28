export type AgentId = 'obras' | 'insumos' | 'ferramentas' | 'transferencias'
type Shade = '50' | '100' | '500' | '600' | '700' | '800'

export interface Agent {
  id: AgentId
  name: string
  short: string
  role: string
  greeting: string
  /** Só disponível no nível Avançado. */
  advanced: boolean
  palette: Record<Shade, string>
  body: [string, string]
  placeholder: string
  suggestions: string[]
  /** DEMO: o áudio não é transcrito; cada gravação usa uma destas frases, em sequência. */
  transcripts: string[]
}

export const AGENTS: Agent[] = [
  {
    id: 'obras',
    name: 'Sites',
    short: 'Sites',
    role: 'Progress, tasks and team',
    greeting: 'What do you want to know about your sites?',
    advanced: false,
    palette: { '50': '#fdf3ec', '100': '#fae1d0', '500': '#cf5a17', '600': '#b84a0e', '700': '#9c3d0a', '800': '#7f3209' },
    body: ['#dd6a24', '#a8430c'],
    placeholder: 'E.g. how is the Garden site?',
    suggestions: ['How are the sites doing?', "Today's tasks", "Who is at Downtown?", 'Log an incident at Garden: rain stopped the masonry'],
    transcripts: ['How are the sites progressing?', "What are today's tasks at Garden?", 'Log an incident at North: the gravel delivery is late.'],
  },
  {
    id: 'insumos',
    name: 'Materials',
    short: 'Materials',
    role: 'Stock and minimum levels',
    greeting: 'Which material do you want to check?',
    advanced: true,
    palette: { '50': '#eaf5f6', '100': '#cfe8eb', '500': '#12808d', '600': '#0e6d79', '700': '#0b5a64', '800': '#094a52' },
    body: ['#22a0ae', '#0b5f6a'],
    placeholder: 'E.g. how much cement is at Garden?',
    suggestions: ['What is running low?', 'How much cement is at each site?', 'Transfer 20 bags of cement to Garden'],
    transcripts: ['What is running low at Garden?', 'Transfer 20 bags of cement from the depot to Garden.', 'How much cement is at each site?'],
  },
  {
    id: 'ferramentas',
    name: 'Tools',
    short: 'Tools',
    role: 'Where they are and who has them',
    greeting: 'Which tool are you looking for?',
    advanced: true,
    palette: { '50': '#f0f0fb', '100': '#dedff6', '500': '#5a5fc7', '600': '#494eb3', '700': '#3c4096', '800': '#30347b' },
    body: ['#7a7fe0', '#4146a8'],
    placeholder: 'E.g. where is the concrete mixer?',
    suggestions: ['Where is the concrete mixer?', 'Who has the jackhammer?', 'Tools with overdue returns'],
    transcripts: ['Where is the concrete mixer?', 'Which tools are overdue?', 'Send the laser level to Downtown.'],
  },
  {
    id: 'transferencias',
    name: 'Transfers',
    short: 'Transfers',
    role: 'Shipments between sites',
    greeting: 'What is moving to another site?',
    advanced: true,
    palette: { '50': '#edf6ee', '100': '#d5ead8', '500': '#33804a', '600': '#286b3c', '700': '#205830', '800': '#1a4827' },
    body: ['#4ba565', '#256438'],
    placeholder: 'E.g. send the jackhammer to North',
    suggestions: ['What is in transit?', 'Send the jackhammer to North', 'Transfer 20 bags of cement to Garden'],
    transcripts: ['What is in transit between sites?', 'Send the jackhammer from Downtown to North.', 'Transfer 10 bags of mortar to North.'],
  },
]

export const agentById = (id: AgentId) => AGENTS.find((a) => a.id === id)!

/** Retinge os utilitários brand-* conforme o assistente ativo. */
export const paletteVars = (a: Agent) =>
  Object.fromEntries(Object.entries(a.palette).map(([k, v]) => [`--color-brand-${k}`, v])) as React.CSSProperties
