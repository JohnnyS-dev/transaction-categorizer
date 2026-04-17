import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// When deploying to GitHub Pages, set `base` to your repo name:
// base: '/transaction-categorizer/'
// Leave as '/' for local development.
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    port: 5173,
    proxy: {
      // During local development, forward /api calls to the Spring Boot backend.
      // Remove this proxy section if you are only running in Demo Mode.
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
