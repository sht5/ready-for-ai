/**
 * Launches the BUILT Electron app and saves a screenshot, so an agent (or a human in CI)
 * can see what the real window looks like. Usage: `pnpm screenshot [out.png]`
 * (Linux without a display: `xvfb-run -a pnpm screenshot`).
 */
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { _electron as electron } from '@playwright/test'

const out = process.argv[2] ?? 'screenshots/app.png'
const dataDir = await mkdtemp(join(tmpdir(), 'screenshot-'))

const app = await electron.launch({
  args: ['.', ...(process.env['CI'] ? ['--no-sandbox'] : [])],
  env: { ...process.env, APP_DATA_FILE: join(dataDir, 'notes.json') },
})
try {
  const window = await app.firstWindow()
  await window.waitForLoadState('networkidle')
  await window.screenshot({ path: out })
  console.warn(`Saved ${out}`)
} finally {
  await app.close()
  await rm(dataDir, { recursive: true, force: true })
}
