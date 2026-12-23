import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { pageContent } from './scripts/pageContent.js'
import { pictures } from './scripts/pictures.js'

const folder = (name) => fileURLToPath(new URL(`./src/${name}`, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pictures(), pageContent()],
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
  resolve: {
    alias: Object.fromEntries(
      ['components', 'constants', 'owner', 'lib', 'store', 'windows'].map((name) => [`#${name}`, folder(name)])
    ),
  },
  test: { include: ['tests/**/*.test.js'] },
})
