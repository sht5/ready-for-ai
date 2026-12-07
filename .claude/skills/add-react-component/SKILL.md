---
name: add-react-component
description: Create a new React component in the Electron renderer with a co-located Testing Library test, following project conventions. Use when adding UI (a view, form, list, dialog) to the app.
---

# Add a React component

## 1. Location and shape

- Reusable pieces → `src/renderer/src/components/<Name>.tsx`; data hooks → `src/renderer/src/hooks/use<Name>.ts`.
- Named export, function component, `type Props`. Presentational components receive data and callbacks
  via props; only hooks call `useApi()`.

```tsx
type Props = { notes: readonly Note[]; onSelect: (id: string) => void }

export function NotePicker({ notes, onSelect }: Props) {
  return (
    <ul aria-label="Pick a note">
      {notes.map((n) => (
        <li key={n.id}>
          <button type="button" onClick={() => onSelect(n.id)}>
            {n.title}
          </button>
        </li>
      ))}
    </ul>
  )
}
```

## 2. Test next to it — `<Name>.test.tsx`

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

it('reports the selected note', async () => {
  const onSelect = vi.fn()
  render(<NotePicker notes={[note]} onSelect={onSelect} />)
  await userEvent.click(screen.getByRole('button', { name: note.title }))
  expect(onSelect).toHaveBeenCalledWith(note.id)
})
```

If the component (or a child) uses `useApi()`, wrap it: `<ApiProvider api={createFakeApi([...])}>`.

## 3. Look at it

- `pnpm screenshot` builds the app, opens the real Electron window and saves `screenshots/app.png`.
  Read the image to check layout.
- `pnpm dev:web` serves the renderer at http://localhost:5173 with an in-memory fake API, for quick
  iteration in a normal browser.

## 4. Verify

```bash
pnpm exec vitest run src/renderer && pnpm typecheck && pnpm lint
```
