/**
 * Single source of truth for every IPC channel.
 *
 * - `request` is validated in the MAIN process (the renderer is untrusted).
 * - `response` documents what the renderer gets back.
 * Add the name to `ipc-channels.ts` first; TypeScript then forces you to add it here, implement it in
 * `src/main/ipc.ts` and expose it in `src/preload/index.ts`.
 * See `.claude/skills/add-ipc-channel/SKILL.md` for the full recipe.
 */
import { z } from 'zod'

import type { IpcChannel } from './ipc-channels'
import { NewNoteSchema, NoteSchema } from './notes'

export type { IpcChannel } from './ipc-channels'

export const ipcContract = {
  'app:get-info': {
    request: z.void(),
    response: z.object({ name: z.string(), version: z.string(), platform: z.string() }),
  },
  'notes:list': {
    request: z.void(),
    response: z.array(NoteSchema),
  },
  'notes:create': {
    request: NewNoteSchema,
    response: NoteSchema,
  },
} as const satisfies Record<IpcChannel, { request: z.ZodType; response: z.ZodType }>

type IpcContract = typeof ipcContract
export type IpcRequest<C extends IpcChannel> = z.input<IpcContract[C]['request']>
export type IpcResponse<C extends IpcChannel> = z.output<IpcContract[C]['response']>

/** The typed API the preload script exposes as `window.api`. */
export type RendererApi = {
  invoke: <C extends IpcChannel>(channel: C, request: IpcRequest<C>) => Promise<IpcResponse<C>>
}
