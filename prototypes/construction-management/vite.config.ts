import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/construction-management/',
  plugins: [react(), tailwindcss()],
  // evita herdar o postcss.config.mjs (Tailwind 3) do portfólio
  css: { postcss: { plugins: [] } },
  // o build é versionado e servido pelo portfólio como arquivo estático
  build: { outDir: '../../public/construction-management', emptyOutDir: true },
  server: { host: true },
})
