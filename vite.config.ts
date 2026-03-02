import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/jardin-lagos/',  // GitHub Pages repo subpath — change to '/' if deploying to custom domain
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@react-three/fiber', '@react-three/drei'],
  },
})
