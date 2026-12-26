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

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: 'wish-photos', configureServer: mountPhotos, configurePreviewServer: mountPhotos },
  ],
})
