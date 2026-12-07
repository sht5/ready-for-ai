import { createContext, use } from 'react'

import type { Api } from './api'

export const ApiContext = createContext<Api | null>(null)

/** Access the IPC API. Tests wrap components in <ApiProvider api={createFakeApi()}>. */
export function useApi(): Api {
  const api = use(ApiContext)
  if (!api) throw new Error('useApi must be used inside <ApiProvider>')
  return api
}
