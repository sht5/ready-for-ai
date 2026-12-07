import { describe, expect, it } from 'vitest'

import { createNote, NOTE_TITLE_MAX, type Note, sortNotes } from './notes'

const now = new Date('2026-01-02T03:04:05.000Z')

describe('createNote', () => {
  it('builds a valid note with id and timestamp', () => {
    expect(createNote({ title: '  Hello ', body: 'b' }, now, 'id-1')).toEqual({
      id: 'id-1',
      title: 'Hello',
      body: 'b',
      createdAt: '2026-01-02T03:04:05.000Z',
    })
  })

  it.each([
    ['empty', ''],
    ['whitespace', '   '],
    ['too long', 'x'.repeat(NOTE_TITLE_MAX + 1)],
  ])('rejects a %s title', (_label, title) => {
    expect(() => createNote({ title, body: '' }, now, 'id')).toThrow()
  })
})

describe('sortNotes', () => {
  const note = (id: string, createdAt: string): Note => ({ id, title: id, body: '', createdAt })

  it('orders newest first and breaks ties by id', () => {
    const notes = [
      note('b', '2026-01-01T00:00:00.000Z'),
      note('c', '2026-02-01T00:00:00.000Z'),
      note('a', '2026-01-01T00:00:00.000Z'),
    ]
    expect(sortNotes(notes).map((n) => n.id)).toEqual(['c', 'a', 'b'])
  })

  it('does not mutate its input', () => {
    const notes = [note('a', '2026-01-01T00:00:00.000Z'), note('b', '2026-02-01T00:00:00.000Z')]
    sortNotes(notes)
    expect(notes.map((n) => n.id)).toEqual(['a', 'b'])
  })
})
