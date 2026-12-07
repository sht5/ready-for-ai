import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

import { z } from 'zod'

import { createNote, type NewNote, type Note, NoteSchema, sortNotes } from '@shared/notes'

export type NotesStore = {
  list: () => Promise<Note[]>
  create: (input: NewNote) => Promise<Note>
}

type Deps = { now?: () => Date; newId?: () => string }

/** JSON-file backed store. File path is injected so tests can use a temp dir. */
export function createNotesStore(filePath: string, deps: Deps = {}): NotesStore {
  const now = deps.now ?? (() => new Date())
  const newId = deps.newId ?? randomUUID

  async function readAll(): Promise<Note[]> {
    try {
      const raw = await readFile(filePath, 'utf8')
      return z.array(NoteSchema).parse(JSON.parse(raw))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
      throw error
    }
  }

  return {
    async list() {
      return sortNotes(await readAll())
    },
    async create(input) {
      const note = createNote(input, now(), newId())
      const notes = [...(await readAll()), note]
      await mkdir(dirname(filePath), { recursive: true })
      await writeFile(filePath, JSON.stringify(notes, null, 2), 'utf8')
      return note
    },
  }
}
