import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { createNotesStore } from './notes-store'

let dir: string
let file: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'notes-'))
  file = join(dir, 'nested', 'notes.json')
})
afterEach(() => rm(dir, { recursive: true, force: true }))

function fixedStore() {
  let n = 0
  return createNotesStore(file, {
    now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, n)),
    newId: () => `id-${String(++n)}`,
  })
}

describe('createNotesStore', () => {
  it('returns an empty list when the file does not exist', async () => {
    expect(await fixedStore().list()).toEqual([])
  })

  it('persists created notes and lists newest first', async () => {
    const store = fixedStore()
    await store.create({ title: 'first', body: '' })
    await store.create({ title: 'second', body: '' })

    expect((await store.list()).map((n) => n.title)).toEqual(['second', 'first'])
    expect(JSON.parse(await readFile(file, 'utf8'))).toHaveLength(2)
  })

  it('rejects a corrupted file instead of silently dropping data', async () => {
    const store = fixedStore()
    await store.create({ title: 'x', body: '' })
    await writeFile(file, '[{"nope":true}]')
    await expect(store.list()).rejects.toThrow()
  })
})
