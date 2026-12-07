import type { Note } from '@shared/notes'

export function NoteList({ notes }: { notes: readonly Note[] }) {
  if (notes.length === 0) return <p>No notes yet.</p>
  return (
    <ul aria-label="Notes">
      {notes.map((note) => (
        <li key={note.id}>
          <strong>{note.title}</strong>
          {note.body && <p>{note.body}</p>}
        </li>
      ))}
    </ul>
  )
}
