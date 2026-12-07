import { resolve } from 'node:path'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * Renderer-only dev server (`pnpm dev:web`): runs the React UI in a normal browser at
 * http://localhost:5173 with an in-memory fake IPC API (see src/renderer/src/main.tsx).
 * Lets agents and browser tooling (e.g. Playwright) inspect the UI without Electron.
 */
export default defineConfig({
  root: resolve('src/renderer'),
  resolve: {
    alias: {
      '@shared': resolve('src/shared'),
      '@renderer': resolve('src/renderer/src'),
    },
  },
  define: { 'import.meta.env.VITE_FAKE_API': JSON.stringify('1') },
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
