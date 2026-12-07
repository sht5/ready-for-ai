/**
 * Channel names only, with zero runtime dependencies, so the sandboxed
 * preload script can import it (sandboxed preloads cannot `require` npm deps).
 */
export const ipcChannels = ['app:get-info', 'notes:list', 'notes:create'] as const
export type IpcChannel = (typeof ipcChannels)[number]
