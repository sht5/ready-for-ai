import { type SubmitEvent, useState } from 'react'

import { NOTE_TITLE_MAX, type NewNote } from '@shared/notes'

type Props = { onSubmit: (note: NewNote) => Promise<void> }

export function NoteForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    try {
      await onSubmit({ title, body })
      setTitle('')
      setBody('')
    } finally {
      setPending(false)
    }
  }

  return (
    <form aria-label="New note" onSubmit={(e) => void handleSubmit(e)}>
      <label>
        Title
        <input
          value={title}
          maxLength={NOTE_TITLE_MAX}
          required
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label>
        Body
        <textarea value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <button type="submit" disabled={pending || title.trim() === ''}>
        Add note
      </button>
    </form>
  )
}
