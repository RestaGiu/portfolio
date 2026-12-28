import type { AgentId } from '../data/agents'
import { SITES, siteById, type SiteId } from '../data/sites'
import { SUPPLIES, supplyById, type SupplyId } from '../data/supplies'
import { TOOLS, toolById, type ToolId } from '../data/tools'
import type { Item } from '../data/transfers'
import { inline, normalize } from './format'
import { moveProblem, toolTransit, type Move, type State } from './store'

/**
 * Interpretação local por palavras-chave. Não há modelo de IA nesta demonstração:
 * o objetivo é testar a experiência (perguntar, conferir, confirmar), não a compreensão.
 */
export type Query =
  | { kind: 'sites'; siteId?: SiteId }
  | { kind: 'tasks'; siteId?: SiteId }
  | { kind: 'team'; siteId?: SiteId }
  | { kind: 'logs'; siteId?: SiteId }
  | { kind: 'supplies'; low: boolean; siteId?: SiteId; supplyId?: SupplyId }
  | { kind: 'tools'; late: boolean; siteId?: SiteId; toolIds?: ToolId[] }
  | { kind: 'transfers' }

export type Action = { kind: 'move'; move: Move; suggestedFrom: boolean } | { kind: 'log'; siteId: SiteId; text: string }

export type Intent =
  | { type: 'query'; agent: AgentId; query: Query }
  | { type: 'action'; agent: AgentId; action: Action }
  /** Entendeu a intenção, mas falta algo ou a ação não é possível. */
  | { type: 'incomplete'; agent: AgentId; message: string }
  /** Recurso do nível Avançado pedido no Básico. */
  | { type: 'locked'; agent: AgentId }
  | { type: 'unknown'; agent: AgentId; message: string }

const hasWord = (t: string, words: string[]) => words.some((w) => new RegExp(`(^|[^a-z0-9])${w}(?![a-z0-9])`).test(t))

interface SiteMention {
  id: SiteId
  isTarget: boolean
}

function findSites(t: string): SiteMention[] {
  return SITES.flatMap((s) =>
    s.aliases.flatMap((a) =>
      [...t.matchAll(new RegExp(`\\b${a}\\b`, 'g'))].map((m) => ({
        id: s.id,
        at: m.index,
        isTarget: /\b(to|into|for)\s+(?:the\s+)?(?:site\s+)?$/.test(t.slice(0, m.index)),
      })),
    ),
  )
    .sort((a, b) => a.at - b.at)
    .filter((m, i, all) => all.findIndex((x) => x.id === m.id) === i)
}

function findTools(t: string): ToolId[] {
  const hits = TOOLS.filter((x) => hasWord(t, x.keys))
  const exact = hits.filter((x) => hasWord(t, x.exact))
  return (exact.length ? exact : hits).map((x) => x.id)
}

const NUMBERS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
}

export function parseQty(t: string): number | null {
  const m = t.match(/-?\d{1,3}(?:,\d{3})+(?!\d)|-?\d+(?:\.\d+)?/)
  if (m) {
    const n = Number(m[0].replaceAll(',', ''))
    return /^\s*thousand\b/.test(t.slice(m.index! + m[0].length)) ? n * 1000 : n
  }
  // por extenso: "twenty-five", "two hundred", "one thousand five hundred"
  let total = 0
  let part = 0
  let found = false
  for (const w of t.split(/[^a-z]+/)) {
    if (w in NUMBERS) part += NUMBERS[w]
    else if (w === 'hundred') part = (part || 1) * 100
    else if (w === 'thousand') {
      total += (part || 1) * 1000
      part = 0
    } else if (found && w !== 'and') break
    else continue
    found = true
  }
  return found ? total + part : null
}

function parseMove(t: string, s: State): Intent {
  const fail = (message: string): Intent => ({ type: 'incomplete', agent: 'transferencias', message })
  const sites = findSites(t)
  const to = sites.find((x) => x.isTarget)?.id
  const from = sites.find((x) => !x.isTarget)?.id
  const supply = SUPPLIES.find((x) => hasWord(t, x.keys))
  const tools = findTools(t)

  if (!supply && !tools.length) return fail("I couldn't identify the material or tool. Which item is moving?")
  if (!to) return fail('Which site should I send it to?')

  let item: Item
  let origin = from
  let suggestedFrom = false
  if (tools.length) {
    let options = tools.filter((id) => s.tools[id].siteId !== to)
    if (!options.length) return fail(`${toolById(tools[0]).name} is already at ${siteById(to).short}.`)
    if (from && options.length > 1) options = options.filter((id) => s.tools[id].siteId === from)
    if (!options.length) return fail(`I couldn't find that tool at ${siteById(from!).short}.`)
    if (options.length > 1)
      return fail(`I found more than one: ${options.map((id) => `${toolById(id).name} (${toolTransit(s, id) ? 'in transit' : siteById(s.tools[id].siteId).short})`).join(' and ')}. Which one?`)
    item = { kind: 'tool', id: options[0] }
    origin ??= s.tools[options[0]].siteId
  } else {
    const { id, name, min } = supply!
    const qty = parseQty(t)
    if (qty === null) return fail(`How many ${supplyById(id).unit[1]} of ${inline(name)} should I transfer?`)
    item = { kind: 'supply', id, qty }
    if (!origin) {
      // sem origem no pedido: sugere o local com maior folga sobre o mínimo
      const spare = (x: SiteId) => (s.stock[x][id] ?? 0) - (min[x] ?? 0)
      origin = SITES.map((x) => x.id)
        .filter((x) => x !== to)
        .sort((a, b) => spare(b) - spare(a))[0]
      suggestedFrom = true
    }
  }
  const move = { item, from: origin!, to }
  const problem = moveProblem(s, move)
  return problem ? fail(problem) : { type: 'action', agent: 'transferencias', action: { kind: 'move', move, suggestedFrom } }
}

function parseLog(original: string, t: string): Intent {
  const fail = (message: string): Intent => ({ type: 'incomplete', agent: 'obras', message })
  const site = findSites(t)[0]
  if (!site || siteById(site.id).type !== 'obra') return fail('Which site should I log the incident for?')
  const colon = original.indexOf(':')
  const text = (colon >= 0 ? original.slice(colon + 1) : '').trim()
  if (!text) return fail('What happened? Write it after a colon, for example: “Log an incident at Garden: rain stopped the masonry”.')
  return { type: 'action', agent: 'obras', action: { kind: 'log', siteId: site.id, text: text[0].toUpperCase() + text.slice(1) } }
}

const NOT_A_SITE = /^(the|this|that|each|every|any|my|our|a|which|what|job|work|building|construction|whole|entire|on|per|one)$/

function interpret(original: string, agent: AgentId, s: State): Intent {
  const t = normalize(original).trim()
  if (/^(please |can you |could you )*(log|record|register|report|note)\b/.test(t) || /\b(log|record|register|report) (an?|the|this) (incident|issue|problem)\b/.test(t)) return parseLog(original, t)
  if (/\b(transfer|send|move|ship|bring|deliver)\b/.test(t)) return parseMove(t, s)

  const unnamed = t.match(/\b([a-z]+) (?:job ?)?site[?.!\s]*$/)?.[1]
  if (unnamed && !NOT_A_SITE.test(unnamed) && !SITES.some((x) => x.aliases.includes(unnamed)))
    return { type: 'unknown', agent, message: `I couldn't find the “${unnamed}” site. I have Garden, Downtown and North.` }

  const siteId = findSites(t)[0]?.id
  const q = (a: AgentId, query: Query): Intent => ({ type: 'query', agent: a, query })
  const late = /\b(late|overdue)\b/.test(t)

  if (/\btransfers\b|in transit|on the way|shipment/.test(t)) return q('transferencias', { kind: 'transfers' })

  const toolIds = findTools(t)
  if (toolIds.length) return q('ferramentas', { kind: 'tools', late: false, toolIds })
  if (/\b(tools?|equipment|returns?)\b/.test(t) || (agent === 'ferramentas' && late))
    return q('ferramentas', { kind: 'tools', late, siteId })

  const supply = SUPPLIES.find((x) => hasWord(t, x.keys))
  const stock = /\b(materials?|suppl(y|ies)|stock|inventory)\b/.test(t)
  // "buy" sozinho não basta: pode ser qualquer coisa, como um café
  const buy = /\b(buy|order|purchase)\b/.test(t) && (stock || /\bwhat\b/.test(t))
  const low = buy || /\b(running|run) (out|low)\b|\b(low|short|shortages?|minimum|restock|below)\b/.test(t)
  if (supply || low || stock)
    return q('insumos', { kind: 'supplies', low: low && !supply, siteId, supplyId: supply?.id })

  if (/\btasks?\b|\bto ?do\b/.test(t)) return q('obras', { kind: 'tasks', siteId })
  if (/\b(team|crew|who|staff|people)\b/.test(t)) return q('obras', { kind: 'team', siteId })
  if (/\b(incidents?|issues?|diary)\b/.test(t)) return q('obras', { kind: 'logs', siteId })
  if (/\bsites?\b|progress|schedule/.test(t) || siteId) return q('obras', { kind: 'sites', siteId })

  return { type: 'unknown', agent, message: "I didn't understand that request. I can help with questions like these:" }
}

export function parseIntent(original: string, agent: AgentId, s: State): Intent {
  const intent = interpret(original, agent, s)
  return s.level === 'basico' && intent.agent !== 'obras' ? { type: 'locked', agent: intent.agent } : intent
}
