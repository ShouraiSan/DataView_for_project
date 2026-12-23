import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

function ticketStartup(): Plugin {
  let packedFont: string | undefined
  let online = false
  let fontRef = ''
  return {
    name: 'ticket-startup',
    configResolved(config) {
      online = config.mode === 'web'
    },
    resolveId(id) {
      if (id === 'virtual:ticket-font') return '\0virtual:ticket-font'
    },
    buildStart() {
      if (!online) return
      fontRef = this.emitFile({
        type: 'asset',
        fileName: 'fonts/HarmonyOS_Sans_SC.ttf',
        source: readFileSync(new URL('./src/assets/HarmonyOS_Sans_SC.ttf', import.meta.url)),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'fonts/HarmonyOS-Sans-LICENSE.txt',
        source: readFileSync(new URL('./src/assets/HarmonyOS-Sans-LICENSE.txt', import.meta.url)),
      })
    },
    load(id) {
      if (id !== '\0virtual:ticket-font') return
      return online ? `export default import.meta.ROLLUP_FILE_URL_${fontRef}` : 'export default ""'
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const earlyStyles = readFileSync(new URL('./src/ticket-splash.css', import.meta.url), 'utf8')
        if (online) return html.replace('<!-- ticket-startup-style -->', () => '<style id="ticket-startup-style">' + earlyStyles + '</style>').replace('<!-- ticket-font-payload -->', '')
        packedFont ??= gzipSync(readFileSync(new URL('./src/assets/HarmonyOS_Sans_SC.ttf', import.meta.url)), { level: 9 }).toString('base64')
        return html
          .replace('<!-- ticket-startup-style -->', () => '<style id="ticket-startup-style">' + earlyStyles + '</style>')
          .replace('<!-- ticket-font-payload -->', () => '<script type="application/octet-stream" id="ticket-font-gzip">' + packedFont + '</script>')
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const online = mode === 'web'
  return {
    base: './',
    plugins: [
      ticketStartup(),
      react(),
      ...(!online ? [viteSingleFile({ removeViteModuleLoader: true })] : []),
    ],
    define: { __TICKET_ONLINE__: JSON.stringify(online) },
    build: {
      outDir: online ? 'dist-web' : 'dist',
      assetsInlineLimit: online ? 0 : Infinity,
      cssCodeSplit: !online,
      modulePreload: online ? { polyfill: false } : false,
      sourcemap: false,
      target: 'safari16',
      reportCompressedSize: false,
      rollupOptions: online ? {} : { output: { inlineDynamicImports: true } },
    },
  }
})
