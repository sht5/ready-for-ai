/**
 * Pure domain logic for notes. No Electron, no React, no I/O:
 * this layer is importable from every process and trivially unit-testable.
 */
import { z } from 'zod'

export const NOTE_TITLE_MAX = 120

export const NoteSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(NOTE_TITLE_MAX),
  body: z.string(),
  createdAt: z.iso.datetime(),
})
export type Note = z.infer<typeof NoteSchema>

export const NewNoteSchema = NoteSchema.pick({ title: true, body: true })
export type NewNote = z.infer<typeof NewNoteSchema>

export function createNote(input: NewNote, now: Date, id: string): Note {
  return NoteSchema.parse({ ...input, id, createdAt: now.toISOString() })
}

/** Newest first; ties broken by id so ordering is deterministic. */
export function sortNotes(notes: readonly Note[]): Note[] {
  return [...notes].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id),
  )
}
