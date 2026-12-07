import type { ReactNode } from 'react'

import type { Api } from './api'
import { ApiContext } from './use-api'

export function ApiProvider({ api, children }: { api: Api; children: ReactNode }) {
  return <ApiContext value={api}>{children}</ApiContext>
}
