import { useCallback, useEffect, useState } from 'react'

import type { NewNote, Note } from '@shared/notes'
import { sortNotes } from '@shared/notes'

import { useApi } from '../lib/use-api'

type State =
  { status: 'loading' } | { status: 'ready'; notes: Note[] } | { status: 'error'; message: string }

export function useNotes() {
  const api = useApi()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    api.invoke('notes:list', undefined).then(
      (notes) => {
        if (!cancelled) setState({ status: 'ready', notes })
      },
      (error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: String(error) })
      },
    )
    return () => {
      cancelled = true
    }
  }, [api])

  const addNote = useCallback(
    async (input: NewNote) => {
      const note = await api.invoke('notes:create', input)
      setState((prev) =>
        prev.status === 'ready'
          ? { status: 'ready', notes: sortNotes([note, ...prev.notes]) }
          : prev,
      )
    },
    [api],
  )

  return { state, addNote }
}
