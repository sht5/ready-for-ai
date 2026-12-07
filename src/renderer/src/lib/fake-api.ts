import { createNote, type Note, sortNotes } from '@shared/notes'

import type { Api } from './api'

/**
 * In-memory implementation of the IPC API for renderer tests and
 * for running the UI in a plain browser (no Electron) if needed.
 */
export function createFakeApi(initial: Note[] = []): Api {
  const notes = [...initial]
  let nextId = 1000
  const handlers = {
    'app:get-info': () => ({ name: 'fake', version: '0.0.0', platform: 'test' }),
    'notes:list': () => sortNotes(notes),
    'notes:create': (input: unknown) => {
      const note = createNote(input as Note, new Date(), String(nextId++))
      notes.push(note)
      return note
    },
  }
  return {
    invoke: (channel, request) => Promise.resolve(handlers[channel](request) as never),
  }
}
