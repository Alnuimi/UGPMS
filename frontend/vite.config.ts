import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',

  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5165',
        // target: 'http://silaapi.runasp.net',
        changeOrigin: true,
        secure: false,
      },
      '/hubs': {
        target: 'http://localhost:5165',
        // target: 'http://silaapi.runasp.net',
        changeOrigin: true,
        secure: false,
        ws: true, // Enable WebSocket proxying for SignalR
      },
      '/uploads': {
        target: 'http://localhost:5165',
        // target: 'http://silaapi.runasp.net',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

