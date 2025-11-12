import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 1400,
    proxy: {
      // Browser calls /api/*; Vite proxies to the backend
      // In Docker: VITE_PROXY_TARGET=http://backend:8000 (set in docker-compose.yml)
      // Local dev: defaults to http://localhost:8000
      // The /api prefix is kept (backend routes are at /api/*)
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        // Keep the /api prefix when forwarding to backend
        ws: true, // Enable WebSocket proxying (for hot-reload)
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
