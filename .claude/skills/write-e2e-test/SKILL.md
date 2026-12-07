---
name: write-e2e-test
description: Write or debug a Playwright end-to-end test that launches the real built Electron app. Use for critical user journeys, main/renderer wiring, and security guarantees that unit tests cannot prove.
---

# Write an Electron E2E test

E2E tests are slow; only write one when a lower layer can't prove the behaviour (see
`.claude/rules/testing.md`).

## Fixtures

`e2e/fixtures.ts` provides:

- `app`: an `ElectronApplication` launched from the built output with an isolated `APP_DATA_FILE`
  in a temp dir (so tests never touch real user data and can run in parallel).
- `window`: the first `BrowserWindow` as a Playwright `Page`.

```ts
import { expect, test } from './fixtures'

test('user can add a note', async ({ window }) => {
  await window.getByLabel('Title').fill('Buy milk')
  await window.getByRole('button', { name: 'Add note' }).click()
  await expect(window.getByRole('list', { name: 'Notes' }).getByText('Buy milk')).toBeVisible()
})
```

Reach into the main process when needed:

```ts
test('reports the app version', async ({ app }) => {
  const version = await app.evaluate(({ app }) => app.getVersion())
  expect(version).toMatch(/^\d+\.\d+\.\d+/)
})
```

## Rules

- Locate by role/label/text; use web-first assertions (`await expect(locator).toBeVisible()`); never
  `waitForTimeout`.
- Each test starts from an empty data file. Seed state through the UI or IPC, not by writing files.

## Run / debug

```bash
pnpm test:e2e                              # builds, then runs all
xvfb-run -a pnpm test:e2e                  # Linux without a display (CI, cloud agents)
pnpm exec playwright test e2e/notes.spec.ts --trace on   # after `pnpm build`; single file with trace
pnpm exec playwright show-trace test-results/**/trace.zip
```
