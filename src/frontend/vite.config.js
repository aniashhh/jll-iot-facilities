import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // A aba Manual lê document/TemplateManual.md e assets/manual direto da raiz do repositório (fonte única).
    fs: { allow: ['../..'] },
  },
})
