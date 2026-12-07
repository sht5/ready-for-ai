import type { IpcMainInvokeEvent } from 'electron'

import { type IpcChannel, ipcChannels } from '@shared/ipc-channels'
import { ipcContract, type IpcRequest, type IpcResponse } from '@shared/ipc-contract'

import type { NotesStore } from './notes-store'

type Handlers = { [C in IpcChannel]: (request: IpcRequest<C>) => Promise<IpcResponse<C>> }

/** Minimal surface of `ipcMain` we depend on, so tests can pass a fake. */
export type IpcMainLike = {
  handle: (channel: string, listener: (event: IpcMainInvokeEvent, arg: unknown) => unknown) => void
}

type Deps = {
  store: NotesStore
  appInfo: IpcResponse<'app:get-info'>
}

export function createHandlers({ store, appInfo }: Deps): Handlers {
  return {
    'app:get-info': () => Promise.resolve(appInfo),
    'notes:list': () => store.list(),
    'notes:create': (request) => store.create(request),
  }
}

/**
 * Registers every channel in the contract. Requests are parsed with the
 * channel's zod schema BEFORE reaching a handler: never trust the renderer.
 */
export function registerIpcHandlers(ipcMain: IpcMainLike, handlers: Handlers): void {
  for (const channel of ipcChannels) {
    ipcMain.handle(channel, async (_event, arg) => {
      const request = ipcContract[channel].request.parse(arg) as never
      const handler = handlers[channel] as (req: never) => Promise<unknown>
      return handler(request)
    })
  }
}
