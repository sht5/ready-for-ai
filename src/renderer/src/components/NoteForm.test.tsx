import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { NoteForm } from './NoteForm'

describe('<NoteForm>', () => {
  it('disables submit until a title is entered', async () => {
    render(<NoteForm onSubmit={vi.fn()} />)
    const button = screen.getByRole('button', { name: 'Add note' })
    expect(button).toBeDisabled()

    await userEvent.type(screen.getByLabelText('Title'), 'Groceries')
    expect(button).toBeEnabled()
  })

  it('submits the note and clears the form', async () => {
    const onSubmit = vi.fn(() => Promise.resolve())
    render(<NoteForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Title'), 'Groceries')
    await userEvent.type(screen.getByLabelText('Body'), 'milk')
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Groceries', body: 'milk' })
    expect(screen.getByLabelText('Title')).toHaveValue('')
  })
})
