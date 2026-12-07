import type { IpcChannel, IpcRequest, IpcResponse, RendererApi } from '@shared/ipc-contract'

/**
 * The renderer's only way to talk to main. Components receive an `Api`
 * (via context) instead of touching `window.api`, so tests can inject a fake.
 */
export type Api = RendererApi

export const windowApi: Api = {
  invoke: <C extends IpcChannel>(channel: C, request: IpcRequest<C>): Promise<IpcResponse<C>> =>
    window.api.invoke(channel, request),
}
