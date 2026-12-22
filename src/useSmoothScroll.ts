import { useEffect, type RefObject } from 'react'
import { measureReading, type ReadingGeometry } from './readingGeometry'

const nativeScroll = 'dialog, input, textarea, select, [contenteditable], .font-terms, [data-native-scroll]'
const stiffness = 180
const damping = 22

/** Keeps wheel scrolling continuous while preserving native touch scrolling. */
export function useSmoothScroll(
  site: RefObject<HTMLDivElement | null>, geometry: RefObject<ReadingGeometry | null>, enabled: boolean,
) {
  useEffect(() => {
    const root = site.current
    if (!root || !enabled) return

    let frame = 0
    let position = window.scrollY
    let target = position
    let velocity = 0
    let lastTime = performance.now()

    const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value))
    const maxScroll = () => geometry.current?.max ?? (geometry.current = measureReading(root)).max
    const write = (value: number) => window.scrollTo({ top: value, behavior: 'instant' })
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      position = window.scrollY
      target = position
      velocity = 0
    }
    const tick = (time: number) => {
      const dt = Math.min(.034, Math.max(.001, (time - lastTime) / 1000))
      lastTime = time
      const max = maxScroll()
      target = clamp(target, max)
      velocity += (target - position) * stiffness * dt
      velocity *= Math.exp(-damping * dt)
      position = clamp(position + velocity * dt, max)
      write(position)
      if (Math.abs(target - position) < .35 && Math.abs(velocity) < 1) {
        position = target
        velocity = 0
        write(target)
        frame = 0
        return
      }
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (frame) return
      position = window.scrollY
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const springTo = (destination: number) => {
      target = clamp(destination, maxScroll())
      velocity = 0
      start()
    }
    const blocked = (targetNode: EventTarget | null) => (
      targetNode instanceof Element && targetNode.closest(nativeScroll) !== null
    ) || (document.getElementById('toc') as HTMLDialogElement | null)?.open === true

    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || blocked(event.target)) return
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.cancelable) return
      event.preventDefault()
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      const delta = event.deltaY * scale
      const max = maxScroll()
      if (!frame) {
        position = window.scrollY
        target = position
      }
      target = clamp(target + delta, max)
      velocity = Math.max(-2800, Math.min(2800, velocity + delta * .16))
      start()
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') { stop(); return }
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || blocked(event.target)) return
      if (event.target instanceof Element && event.target.closest('button, a, summary, [role="button"], [role="switch"]')) return
      if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key)) return
      const { height, max } = geometry.current ?? (geometry.current = measureReading(root))
      const current = frame ? target : window.scrollY
      const step = Math.max(100, height * .82)
      const destination = event.key === 'Home' ? 0 : event.key === 'End' ? max :
        current + (event.key === 'ArrowUp' ? -48 : event.key === 'ArrowDown' ? 48 : event.key === 'PageUp' || (event.key === ' ' && event.shiftKey) ? -step : step)
      event.preventDefault()
      springTo(destination)
    }

    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('pointerdown', stop, { passive: true })
    window.addEventListener('keydown', key)
    window.addEventListener('hashchange', stop)
    window.addEventListener('resize', stop)
    return () => {
      stop()
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('keydown', key)
      window.removeEventListener('hashchange', stop)
      window.removeEventListener('resize', stop)
    }
  }, [site, geometry, enabled])
}
