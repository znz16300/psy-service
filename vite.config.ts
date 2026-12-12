import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: ./ дозволяє сайту працювати на GitHub Pages за адресою /psy-service/
export default defineConfig({
  base: './',
  plugins: [react()],
})
