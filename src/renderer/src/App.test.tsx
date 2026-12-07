import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import type { Note } from '@shared/notes'

import { App } from './App'
import { createFakeApi } from './lib/fake-api'
import { ApiProvider } from './lib/api-context'

const existing: Note = {
  id: '1',
  title: 'Existing',
  body: '',
  createdAt: '2026-01-01T00:00:00.000Z',
}

function renderApp(api = createFakeApi([existing])) {
  render(
    <ApiProvider api={api}>
      <App />
    </ApiProvider>,
  )
  return api
}

describe('<App>', () => {
  it('loads and shows notes from main', async () => {
    renderApp()
    expect(await screen.findByText('Existing')).toBeInTheDocument()
  })

  it('adds a note through the API', async () => {
    renderApp()
    await screen.findByText('Existing')

    await userEvent.type(screen.getByLabelText('Title'), 'New one')
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }))

    const items = await screen.findAllByRole('listitem')
    expect(items.map((li) => li.querySelector('strong')?.textContent)).toEqual([
      'New one',
      'Existing',
    ])
  })

  it('shows an error when loading fails', async () => {
    renderApp({ invoke: () => Promise.reject(new Error('boom')) })
    expect(await screen.findByRole('alert')).toHaveTextContent('boom')
  })
})
