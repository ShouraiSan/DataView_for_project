import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { chapters } from './data'

const quietMs = 160
const wheelEndRoom = 20
const nativeScroll = 'dialog, input, textarea, select, [contenteditable], .font-terms, [data-native-scroll]'

type Stop = { id: string, start: number, end: number, seam: HTMLElement | null }

export function useChapterPaging(site: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = site.current
    if (!root || !enabled) return

    let tween: gsap.core.Timeline | undefined
    let lastWheel = -Infinity, lastDirection = 0, wheelDistance = 0, gestureConsumed = false
    let touch: { x: number, y: number, initialY: number, dir: number, landing: Stop | undefined, native: boolean } | undefined
    const blocked = (target: EventTarget | null) => (
      root.querySelector('dialog[open]') !== null ||
      (target instanceof Element && target.closest(nativeScroll) !== null)
    )
    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    const allStops = () => {
      const offset = window.scrollY
      return chapters.flatMap(([id], i): Stop[] => {
        const section = document.getElementById(id)
        if (!section) return []
        const box = section.getBoundingClientRect()
        const start = i === 0 ? 0 : Math.max(0, Math.min(maxScroll(), box.top + offset - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0)))
        const end = i === 0
          ? Math.max(0, box.bottom + offset - window.innerHeight)
          : Math.max(start, Math.min(maxScroll(), box.bottom + offset - window.innerHeight + 18))
        return [{ id, start, end, seam: i === 0 ? null : section.parentElement?.querySelector('.chapter-seam') ?? null }]
      })
    }
    const stopAt = (stops: Stop[], y: number) => {
      let i = 0
      while (i + 1 < stops.length && stops[i + 1].start <= y + 3) i++
      return i
    }
    const neighbor = (stops: Stop[], direction: number, y: number, room: number) => {
      const i = stopAt(stops, y)
      const here = stops[i]
      if (!here) return
      if (direction > 0 && y >= here.end - (i === 0 ? 72 : room)) return stops[i + 1]
      if (direction < 0 && y <= here.start + Math.max(28, room) && i > 0) return stops[i - 1]
    }
    const cancel = () => {
      tween?.kill()
      tween = undefined
      delete root.dataset.chapterPaging
    }
    const go = (target: Stop, direction: number) => {
      cancel()
      const now = window.scrollY
      const max = maxScroll()
      const destination = Math.min(max, target.start)
      if (Math.abs(now - destination) < 3) return
      const between = direction > 0
        ? target.seam
        : document.getElementById(chapters[stopAt(allStops(), now)]?.[0] ?? 'opening')?.parentElement?.querySelector('.chapter-seam')
      const seam = between?.getBoundingClientRect()
      const midpoint = seam ? seam.top + now + seam.height / 2 - window.innerHeight * .51 : -1
      const hasMidpoint = midpoint > Math.min(now, destination) + 44 && midpoint < Math.max(now, destination) - 44
      const travel = { y: now }
      root.dataset.chapterPaging = target.id
      const write = () => window.scrollTo({ top: travel.y, behavior: 'instant' })
      tween = gsap.timeline({
        onComplete: () => {
          tween = undefined
          delete root.dataset.chapterPaging
        },
        onUpdate: write,
      })
      if (hasMidpoint) {
        tween.to(travel, { y: midpoint, duration: .34, ease: 'power2.in' })
        tween.to(travel, { y: destination, duration: .51, ease: 'power3.out' })
      } else {
        tween.to(travel, { y: destination, duration: .72, ease: 'power2.inOut' })
      }
    }
    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || blocked(event.target)) return
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !event.cancelable) return
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1)
      const direction = Math.sign(delta)
      const now = performance.now()
      if (now - lastWheel > quietMs) { gestureConsumed = false; wheelDistance = 0 }
      if (direction !== lastDirection) wheelDistance = 0
      lastWheel = now
      lastDirection = direction
      if (tween || gestureConsumed) {
        event.preventDefault()
        gestureConsumed = true
        return
      }
      const y = window.scrollY
      const stops = allStops()
      const next = neighbor(stops, direction, y, wheelEndRoom)
      if (!next) {
        wheelDistance = 0
        const index = stopAt(stops, y)
        const here = stops[index]
        const edge = direction > 0 ? here?.end : here?.start
        const canPage = direction > 0 ? index < stops.length - 1 : index > 0
        if (canPage && edge !== undefined && direction * (edge - y) > 0 && direction * (y + delta - edge) >= 0) {
          // Land on the final lines of a long spread even with one large wheel delta.
          event.preventDefault()
          gestureConsumed = true
          window.scrollTo({ top: edge, behavior: 'instant' })
        }
        return
      }
      event.preventDefault()
      wheelDistance += Math.abs(delta)
      if (wheelDistance < 20) return
      gestureConsumed = true
      go(next, direction)
    }
    const touchStart = (event: TouchEvent) => {
      cancel()
      touch = undefined
      if (event.touches.length !== 1 || blocked(event.target)) return
      const start = event.touches[0]
      touch = { x: start.clientX, y: start.clientY, initialY: window.scrollY, dir: 0, landing: undefined, native: false }
    }
    const touchMove = (event: TouchEvent) => {
      if (!touch || event.touches.length !== 1) { touch = undefined; return }
      const point = event.touches[0]
      const dy = touch.y - point.clientY, dx = touch.x - point.clientX
      if (touch.dir === 0 && !touch.native && Math.max(Math.abs(dx), Math.abs(dy)) >= 8) {
        if (Math.abs(dx) >= Math.abs(dy)) { touch.native = true; return }
        touch.dir = Math.sign(dy)
        touch.landing = neighbor(allStops(), touch.dir, touch.initialY, 32)
        if (!touch.landing || !event.cancelable) touch.native = true
      }
      if (touch.dir && !touch.native && event.cancelable) event.preventDefault()
    }
    const touchEnd = (event: TouchEvent) => {
      const current = touch
      touch = undefined
      if (!current?.landing || current.native) return
      const dy = current.y - (event.changedTouches[0]?.clientY ?? current.y)
      if (current.dir * dy >= 28) {
        if (event.cancelable) event.preventDefault()
        go(current.landing, current.dir)
      }
    }
    const touchCancel = () => { touch = undefined }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key)) cancel()
    }

    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('touchstart', touchStart, { passive: true })
    window.addEventListener('touchmove', touchMove, { passive: false })
    window.addEventListener('touchend', touchEnd, { passive: false })
    window.addEventListener('touchcancel', touchCancel)
    window.addEventListener('pointerdown', cancel, { passive: true })
    window.addEventListener('keydown', key)
    window.addEventListener('hashchange', cancel)
    window.addEventListener('resize', cancel)
    return () => {
      cancel()
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('touchstart', touchStart)
      window.removeEventListener('touchmove', touchMove)
      window.removeEventListener('touchend', touchEnd)
      window.removeEventListener('touchcancel', touchCancel)
      window.removeEventListener('pointerdown', cancel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('hashchange', cancel)
      window.removeEventListener('resize', cancel)
    }
  }, [site, enabled])
}
