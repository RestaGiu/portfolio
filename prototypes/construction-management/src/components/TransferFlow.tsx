import { useState } from 'react'
import { SITES, siteById, type SiteId } from '../data/sites'
import { SUPPLIES, supplyById, type SupplyId } from '../data/supplies'
import { TOOLS, type ToolId } from '../data/tools'
import type { Item } from '../data/transfers'
import { formatQty } from '../lib/format'
import { parseQty } from '../lib/intents'
import { createTransfer, moveProblem, moveWarning, useStore } from '../lib/store'
import { Field, Sheet, SmallButton, fieldClass } from './kit'
import { useToast } from './ui'

/** Transferência manual: mesmo resultado do pedido feito ao assistente, com as mesmas regras. */
export function TransferFlow({ toolId, onClose, onDone }: { toolId?: ToolId; onClose: () => void; onDone: () => void }) {
  const s = useStore()
  const toast = useToast()
  const [item, setItem] = useState<string>(toolId ? `tool:${toolId}` : 'supply:cimento')
  const [from, setFrom] = useState<SiteId>('deposito')
  const [to, setTo] = useState<SiteId>(toolId && s.tools[toolId].siteId === 'jardim' ? 'centro' : 'jardim')
  const [qty, setQty] = useState('')

  const [kind, id] = item.split(':')
  const isTool = kind === 'tool'
  const origin = isTool ? s.tools[id as ToolId].siteId : from
  const chosen: Item = isTool ? { kind: 'tool', id: id as ToolId } : { kind: 'supply', id: id as SupplyId, qty: parseQty(qty) ?? 0 }
  const move = { item: chosen, from: origin, to }
  const waiting = !isTool && !qty.trim()
  const problem = waiting ? null : moveProblem(s, move)
  const warning = waiting || problem ? null : moveWarning(s, move)

  return (
    <Sheet title="New transfer" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (waiting || problem || !createTransfer(move)) return
          toast(`Shipment to ${siteById(to).short} logged`)
          onDone()
        }}
      >
        <Field label="Item">
          <select className={fieldClass} value={item} onChange={(e) => setItem(e.target.value)}>
            <optgroup label="Materials">
              {SUPPLIES.map((x) => (
                <option key={x.id} value={`supply:${x.id}`}>{x.name}</option>
              ))}
            </optgroup>
            <optgroup label="Tools">
              {TOOLS.map((x) => (
                <option key={x.id} value={`tool:${x.id}`}>{x.name}</option>
              ))}
            </optgroup>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="From">
            <select className={`${fieldClass} disabled:bg-surface`} value={origin} disabled={isTool} onChange={(e) => setFrom(e.target.value as SiteId)}>
              {SITES.map((x) => (
                <option key={x.id} value={x.id}>{x.short}</option>
              ))}
            </select>
          </Field>
          <Field label="To">
            <select className={fieldClass} value={to} onChange={(e) => setTo(e.target.value as SiteId)}>
              {SITES.map((x) => (
                <option key={x.id} value={x.id}>{x.short}</option>
              ))}
            </select>
          </Field>
        </div>
        {!isTool && (
          <Field label={`Quantity (${supplyById(id as SupplyId).unit[1]}) · ${siteById(from).short} has ${formatQty(id as SupplyId, s.stock[from][id as SupplyId] ?? 0)}`}>
            <input className={fieldClass} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="E.g. 20" />
          </Field>
        )}
        <p role="status" className={`mt-3 min-h-5 text-[12.5px] leading-snug ${problem ? 'text-[#a3231f]' : 'text-[#7d4300]'}`}>{problem ?? warning}</p>
        <div className="mt-3 flex gap-2.5">
          <SmallButton onClick={onClose}>Cancel</SmallButton>
          <button type="submit" disabled={waiting || Boolean(problem)} className="press h-10 flex-1 rounded-full bg-brand-600 text-[12.5px] font-medium text-white disabled:bg-[#dedbd6] disabled:text-ink-500">
            Send
          </button>
        </div>
      </form>
    </Sheet>
  )
}
