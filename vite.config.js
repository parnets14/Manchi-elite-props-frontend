import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://manchi-elite-props-backend.onrender.com',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'https://manchi-elite-props-backend.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
