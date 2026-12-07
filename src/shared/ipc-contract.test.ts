import { describe, expect, it } from 'vitest'

import { ipcChannels } from './ipc-channels'
import { ipcContract } from './ipc-contract'

describe('ipc contract', () => {
  it('defines a schema for exactly the declared channels', () => {
    expect(Object.keys(ipcContract).sort()).toEqual([...ipcChannels].sort())
  })

  it('uses namespaced channel names', () => {
    for (const channel of ipcChannels) expect(channel).toMatch(/^[a-z]+:[a-z-]+$/)
  })
})
