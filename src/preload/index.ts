/**
 * Preload: the ONLY bridge between renderer and main.
 * Expose a narrow, typed API; never expose `ipcRenderer` itself.
 */
import { contextBridge, ipcRenderer } from 'electron'

import { type IpcChannel, ipcChannels } from '@shared/ipc-channels'
import type { RendererApi } from '@shared/ipc-contract'

const allowed = new Set<string>(ipcChannels)

const api: RendererApi = {
  invoke: (channel: IpcChannel, request: unknown) => {
    if (!allowed.has(channel)) return Promise.reject(new Error(`Unknown IPC channel: ${channel}`))
    return ipcRenderer.invoke(channel, request)
  },
} as RendererApi

contextBridge.exposeInMainWorld('api', api)
