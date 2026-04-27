import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev',
        changeOrigin: true
      },
      '/oauth': {
        target: 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev',
        changeOrigin: true
      }
    }
  }
})