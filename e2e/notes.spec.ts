import type { RendererApi } from '../src/shared/ipc-contract'

import { expect, test } from './fixtures'

test('starts with an empty list and adds a note', async ({ window }) => {
  await expect(window.getByRole('heading', { name: 'Notes' })).toBeVisible()
  await expect(window.getByText('No notes yet.')).toBeVisible()

  await window.getByLabel('Title').fill('Buy milk')
  await window.getByRole('button', { name: 'Add note' }).click()

  await expect(window.getByRole('list', { name: 'Notes' }).getByText('Buy milk')).toBeVisible()
})

test('renderer is sandboxed: no Node globals leak into the page', async ({ window }) => {
  const leaked = await window.evaluate(() => ({
    require: typeof (globalThis as Record<string, unknown>)['require'],
    process: typeof (globalThis as Record<string, unknown>)['process'],
    api: typeof (globalThis as Record<string, unknown>)['api'],
  }))
  expect(leaked).toEqual({ require: 'undefined', process: 'undefined', api: 'object' })
})

test('main process rejects malformed IPC payloads', async ({ window }) => {
  const error = await window.evaluate(() =>
    (globalThis as unknown as { api: RendererApi }).api
      .invoke('notes:create', { title: 123 } as never)
      .then(
        () => null,
        (e: unknown) => String(e),
      ),
  )
  expect(error).toMatch(/invalid/i)
})
