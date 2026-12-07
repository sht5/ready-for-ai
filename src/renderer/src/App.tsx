import { NoteForm } from './components/NoteForm'
import { NoteList } from './components/NoteList'
import { useNotes } from './hooks/useNotes'

export function App() {
  const { state, addNote } = useNotes()

  return (
    <main>
      <h1>Notes</h1>
      <NoteForm onSubmit={addNote} />
      {state.status === 'loading' && <p role="status">Loading…</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'ready' && <NoteList notes={state.notes} />}
    </main>
  )
}
