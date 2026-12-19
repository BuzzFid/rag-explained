import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' makes the built site work from any folder or static host
// (GitHub Pages, Netlify, Vercel, or opening dist/ behind any web server).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
