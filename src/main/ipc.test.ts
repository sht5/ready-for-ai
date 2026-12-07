import { describe, expect, it, vi } from 'vitest'

import { ipcChannels } from '@shared/ipc-channels'

import { createHandlers, type IpcMainLike, registerIpcHandlers } from './ipc'
import type { NotesStore } from './notes-store'

type Listener = Parameters<IpcMainLike['handle']>[1]

function setup() {
  const listeners = new Map<string, Listener>()
  const ipcMain: IpcMainLike = { handle: (channel, listener) => listeners.set(channel, listener) }
  const store: NotesStore = {
    list: vi.fn(() => Promise.resolve([])),
    create: vi.fn((input) =>
      Promise.resolve({ ...input, id: '1', createdAt: '2026-01-01T00:00:00.000Z' }),
    ),
  }
  const handlers = createHandlers({
    store,
    appInfo: { name: 'test', version: '0.0.0', platform: 'linux' },
  })
  registerIpcHandlers(ipcMain, handlers)

  const invoke = (channel: string, arg?: unknown) => {
    const listener = listeners.get(channel)
    if (!listener) throw new Error(`no handler for ${channel}`)
    return listener({} as never, arg)
  }
  return { listeners, store, invoke }
}

describe('registerIpcHandlers', () => {
  it('registers every channel in the contract', () => {
    expect([...setup().listeners.keys()].sort()).toEqual([...ipcChannels].sort())
  })

  it('passes valid requests through to the handler', async () => {
    const { invoke, store } = setup()
    await expect(invoke('notes:create', { title: 'hi', body: '' })).resolves.toMatchObject({
      title: 'hi',
    })
    expect(store.create).toHaveBeenCalledWith({ title: 'hi', body: '' })
  })

  it('rejects invalid requests before they reach the handler', async () => {
    const { invoke, store } = setup()
    await expect(invoke('notes:create', { title: 42 })).rejects.toThrow()
    expect(store.create).not.toHaveBeenCalled()
  })
})
