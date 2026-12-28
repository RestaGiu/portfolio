import { createContext, useContext } from 'react'

/** Avisos rápidos (toast). Módulo próprio para o contexto sobreviver ao hot reload. */
const ToastContext = createContext<(message: string) => void>(() => {})
export const useToast = () => useContext(ToastContext)
export const ToastProvider = ToastContext.Provider
