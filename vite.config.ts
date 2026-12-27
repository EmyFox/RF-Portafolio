import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { createServer, defineConfig, type Plugin, type ViteDevServer } from 'vite'

/**
 * Renderiza las páginas de React a HTML estático, tanto en desarrollo como en build.
 * El navegador recibe el contenido completo y nunca descarga React.
 */
function paginasEstaticas(): Plugin {
  let dev: ViteDevServer | undefined
  let ssr: ViteDevServer | undefined

  return {
    name: 'paginas-estaticas',
    configureServer(server) {
      dev = server
    },
    async buildStart() {
      if (dev) return
      ssr = await createServer({
        configFile: false,
        plugins: [react()],
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, ws: false },
        optimizeDeps: { noDiscovery: true },
      })
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const servidor = dev ?? ssr
        if (!servidor) throw new Error('No hay servidor para renderizar las páginas')
        const { renderizar } = await servidor.ssrLoadModule('/src/render.tsx')
        return renderizar(ctx.path, html)
      },
    },
    handleHotUpdate({ file, server }) {
      if (/\.tsx?$/.test(file)) server.ws.send({ type: 'full-reload' })
    },
    async closeBundle() {
      await ssr?.close()
    },
  }
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), paginasEstaticas()],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        inicio: resolve(import.meta.dirname, 'index.html'),
        esports: resolve(import.meta.dirname, 'esports/index.html'),
        noEncontrada: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
