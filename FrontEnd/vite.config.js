import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { salesforceMiddleware } from './salesforce.js'

/** Mounts the server-side Salesforce proxy at /api/sf/* on the dev and preview servers. */
function salesforceProxy(env) {
  return {
    name: 'salesforce-proxy',
    configureServer(server) {
      server.middlewares.use(salesforceMiddleware(env))
    },
    configurePreviewServer(server) {
      server.middlewares.use(salesforceMiddleware(env))
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix loads every variable (SF_*), but they stay server-side — only VITE_* reach the browser.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), salesforceProxy(env)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
