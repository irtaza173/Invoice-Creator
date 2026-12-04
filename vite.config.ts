import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://irtaza173.github.io/Invoice-Creator/ — relative base works there and locally.
export default defineConfig({
  base: './',
  plugins: [react()],
})
