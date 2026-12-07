import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  _electron as electron,
  type ElectronApplication,
  type Page,
  test as base,
} from '@playwright/test'

type Fixtures = { app: ElectronApplication; window: Page }

/** Launches the built app with an isolated data file per test. */
export const test = base.extend<Fixtures>({
  app: async ({}, use) => {
    const dir = await mkdtemp(join(tmpdir(), 'e2e-'))
    const app = await electron.launch({
      args: ['.', ...(process.env['CI'] ? ['--no-sandbox'] : [])],
      env: { ...process.env, APP_DATA_FILE: join(dir, 'notes.json'), NODE_ENV: 'production' },
    })
    await use(app)
    await app.close()
    await rm(dir, { recursive: true, force: true })
  },
  window: async ({ app }, use) => {
    const window = await app.firstWindow()
    await window.waitForLoadState('domcontentloaded')
    await use(window)
  },
})

export { expect } from '@playwright/test'
