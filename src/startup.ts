import { gunzipSync } from 'fflate'
import harmonyFontUrl from 'virtual:ticket-font'

declare const __TICKET_ONLINE__: boolean

const nextTask = () => new Promise<void>(resolve => window.setTimeout(resolve, 0))
const minimumSplashMs = 3000
const decodeBase64 = (text: string): Uint8Array<ArrayBuffer> => {
  const fast = (Uint8Array as typeof Uint8Array & { fromBase64?: (data: string) => Uint8Array<ArrayBuffer> }).fromBase64
  if (fast) return fast(text)
  const raw = atob(text)
  const decoded = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) decoded[i] = raw.charCodeAt(i)
  return decoded
}

let typeface: Promise<void> | undefined
let artworkWarmup: Promise<void> | undefined

function warmArtwork(site: HTMLElement) {
  return artworkWarmup ??= Promise.all(Array.from(site.querySelectorAll<HTMLImageElement>('img'), image => {
    image.loading = 'eager'
    image.fetchPriority = 'high'
    return image.decode().catch(() => undefined)
  })).then(() => {
    performance.mark('ticket:artwork-ready')
  })
}

export function loadTypeface() {
  return typeface ??= (async () => {
    if (__TICKET_ONLINE__) {
      try {
        const response = await fetch(harmonyFontUrl, { cache: 'force-cache' })
        if (!response.ok) throw new Error('Font request returned HTTP ' + response.status)
        const font = new FontFace('HarmonyOS Sans SC', await response.arrayBuffer(), { weight: '40 900', style: 'normal', display: 'swap' })
        document.fonts.add(await font.load())
        performance.mark('ticket:font-ready')
      } catch (error) {
        console.warn('HarmonyOS Sans SC did not load. The page remains readable with a system font.', error)
      }
      return
    }

    const node = document.getElementById('ticket-font-gzip')
    const packed = node?.textContent ?? ''
    if (!packed) return
    try {
      let source: ArrayBuffer
      if (typeof DecompressionStream === 'function') {
        let read = 0, pending = 0
        const binary = new ReadableStream<Uint8Array<ArrayBuffer>>({
          async pull(stream) {
            const next = Math.min(read + 524288, packed.length)
            stream.enqueue(decodeBase64(packed.slice(read, next)))
            read = next
            if (read >= packed.length) stream.close()
            else if (++pending === 4) { pending = 0; await nextTask() }
          },
        })
        source = await new Response(binary.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      } else {
        source = gunzipSync(decodeBase64(packed)).slice().buffer
      }
      const font = new FontFace('HarmonyOS Sans SC', source, { weight: '40 900', style: 'normal', display: 'swap' })
      document.fonts.add(await font.load())
      performance.mark('ticket:font-ready')
    } catch (error) {
      // The page remains readable if font decoding is unavailable.
      console.warn('HarmonyOS Sans SC did not load.', error)
    } finally {
      node?.remove()
    }
  })()
}

export function splashIsOpen() {
  return document.documentElement.hasAttribute('data-ticket-opening')
}

export function releaseTicket() {
  if (!splashIsOpen()) return
  document.documentElement.removeAttribute('data-ticket-opening')
  const root = document.getElementById('root')
  if (root) root.inert = false
  document.getElementById('ticket-splash')?.remove()
  performance.mark('ticket:revealed')
  window.dispatchEvent(new Event('ticket:revealed'))
}

export async function prepareOpening(site: HTMLElement) {
  performance.mark('ticket:app-mounted')
  const start = performance.getEntriesByName('ticket:splash-start')[0]?.startTime ?? performance.now()
  const image = site.querySelector<HTMLImageElement>('.poster-window img')
  const artwork = image?.decode().catch(() => undefined).then(() => performance.mark('ticket:hero-decoded'))
  const allArtwork = warmArtwork(site)
  if (__TICKET_ONLINE__) {
    window.addEventListener('ticket:revealed', () => {
      const artworkPriority = new Promise<void>(resolve => {
        const timeout = window.setTimeout(resolve, 4500)
        void allArtwork.finally(() => { clearTimeout(timeout); resolve() })
      })
      void artworkPriority.then(() => loadTypeface())
    }, { once: true })
  }
  await Promise.all([__TICKET_ONLINE__ ? Promise.resolve() : loadTypeface(), artwork])
  if (!splashIsOpen()) return
  performance.mark('ticket:content-ready')
  await new Promise<void>(resolve => setTimeout(resolve, Math.max(0, minimumSplashMs - (performance.now() - start))))
  if (!splashIsOpen()) return
  const splash = document.getElementById('ticket-splash')
  if (!splash) { releaseTicket(); return }
  const panel = splash.querySelector('.splash-panel-top')
  panel?.addEventListener('animationend', releaseTicket, { once: true })
  splash.dataset.outro = ''
  window.setTimeout(releaseTicket, 720)
}
