import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://31.97.241.99:3001',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://31.97.241.99:3001',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://31.97.241.99:3001',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
