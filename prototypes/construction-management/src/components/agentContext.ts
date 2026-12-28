import { createContext, useContext } from 'react'
import { AGENTS, type Agent } from '../data/agents'

/** Assistente ativo. Módulo próprio, sem componentes, para sobreviver ao hot reload. */
export const AgentContext = createContext<Agent>(AGENTS[0])
export const useAgent = () => useContext(AgentContext)
