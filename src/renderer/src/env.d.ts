/// <reference types="vite/client" />
import type { RendererApi } from '@shared/ipc-contract'

declare global {
  // Declaration merging requires an interface here.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    api: RendererApi
  }
}
