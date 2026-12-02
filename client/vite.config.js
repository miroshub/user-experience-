import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// api calls go to the express server so no cors setup is needed and only the port is read from the env file so secrets never reach the client
export default defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, '..', 'PORT')
  const apiTarget = process.env.API_TARGET || `http://localhost:${rootEnv.PORT || 3000}`

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': apiTarget,
        // the live chat socket goes to the same server
        '/socket.io': { target: apiTarget, ws: true },
      },
    },
    // client tests use a fake browser and react testing library
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
      css: false,
    },
  }
})
