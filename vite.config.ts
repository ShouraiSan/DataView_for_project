import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

function ticketStartup(): Plugin {
  let packedFont: string | undefined
  return {
    name: 'ticket-startup',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const earlyStyles = readFileSync(new URL('./src/ticket-splash.css', import.meta.url), 'utf8')
        packedFont ??= gzipSync(readFileSync(new URL('./src/assets/HarmonyOS_Sans_SC.ttf', import.meta.url)), { level: 9 }).toString('base64')
        return html
          .replace('<!-- ticket-startup-style -->', () => '<style id="ticket-startup-style">' + earlyStyles + '</style>')
          .replace('<!-- ticket-font-payload -->', () => '<script type="application/octet-stream" id="ticket-font-gzip">' + packedFont + '</script>')
      },
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [ticketStartup(), react(), viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
    modulePreload: false,
    sourcemap: false,
    target: 'safari16',
    reportCompressedSize: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
