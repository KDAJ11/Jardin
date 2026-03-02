import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/jardin-lagos/',  // GitHub Pages repo subpath — change to '/' for custom domain or Netlify/Vercel
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@react-three/fiber', '@react-three/drei'],
  },
})
