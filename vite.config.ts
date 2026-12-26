import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handlePhotos } from './api/wish-photos'

function mountPhotos(server: ViteDevServer | PreviewServer) {
  const env = loadEnv(server.config.mode, server.config.root, 'GOOGLE_DRIVE_')
  server.middlewares.use('/api/wish-photos', (req, res) => {
    void handlePhotos(req, res, env)
  })
}

// No automatic VITE_* export. Only the public photo origin belongs in the browser.
export default defineConfig(({ mode }) => {
  const value = loadEnv(mode, process.cwd(), 'VITE_PHOTO_WORKER_URL').VITE_PHOTO_WORKER_URL?.trim()
  let origin = ''
  if (value) {
    const message = 'VITE_PHOTO_WORKER_URL must be a public HTTPS origin without credentials, paths or query strings.'
    if (!URL.canParse(value)) throw new Error(message)
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error(message)
    }
    origin = url.origin
  }
  return {
    envPrefix: [],
    define: { 'import.meta.env.VITE_PHOTO_WORKER_URL': JSON.stringify(origin) },
    plugins: [
      react(),
      tailwindcss(),
      { name: 'wish-photos', configureServer: mountPhotos, configurePreviewServer: mountPhotos },
    ],
  }
})
