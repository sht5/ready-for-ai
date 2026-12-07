---
paths:
  - 'src/renderer/**/*.{ts,tsx}'
---

# Renderer rules (React, browser context)

- The renderer is sandboxed: no `electron`, no `node:*`, no imports from `src/main` or `src/preload`.
  Need a capability from the OS? Add an IPC channel (skill: `add-ipc-channel`).
- Talk to main only through `useApi().invoke(channel, request)`. Wrap calls in a hook in
  `src/renderer/src/hooks/` rather than calling the API from components.
- Function components only. Props typed with a `type Props = {...}`. Named exports (no default exports)
  so renames and grep work.
- React 19: use `use(Context)` and `<Context value>`; the React Compiler-oriented `react-hooks` lint rules
  are on, so don't mutate props/state and don't read refs during render.
- Accessibility is part of the API: every input has a label, buttons have text, status messages use
  `role="status"` / `role="alert"`. Tests query by role/label, so a11y regressions fail tests.
- Component test lives next to the component: `Foo.tsx` + `Foo.test.tsx`, wrapped in
  `<ApiProvider api={createFakeApi(...)}>` when it needs data.
