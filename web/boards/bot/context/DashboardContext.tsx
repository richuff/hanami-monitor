import { uiText } from '../../../i18n'
import { createContext, useContext, useSyncExternalStore } from 'react'
import type { DashboardScope } from '../types/dashboard'
import type { createStore } from '../store.js'
export const DashboardContext = createContext<ReturnType<typeof createStore> | null>(null)
export function useDashboardScope() {
  const store = useContext(DashboardContext)
  if (!store) throw new Error(uiText("缺少看板上下文"))
  useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)
  return store.scope as unknown as DashboardScope
}
