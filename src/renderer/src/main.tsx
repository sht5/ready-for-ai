import './styles.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App'
import { type Api, windowApi } from './lib/api'
import { ApiProvider } from './lib/api-context'

// `pnpm dev:web` sets VITE_FAKE_API so the UI runs in a plain browser without Electron.
// The dynamic import keeps the fake out of production bundles.
const api: Api = import.meta.env['VITE_FAKE_API']
  ? (await import('./lib/fake-api')).createFakeApi()
  : windowApi

const root = document.getElementById('root')
if (!root) throw new Error('#root element missing from index.html')

createRoot(root).render(
  <StrictMode>
    <ApiProvider api={api}>
      <App />
    </ApiProvider>
  </StrictMode>,
)
