import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { measureReading, type ReadingGeometry, type ReadingStop } from './readingGeometry'

const quietMs = 160
const wheelEndRoom = 20
const nativeScroll = 'dialog, input, textarea, select, [contenteditable], .font-terms, [data-native-scroll]'

export function useChapterPaging(
  site: RefObject<HTMLDivElement | null>, geometry: RefObject<ReadingGeometry | null>, enabled: boolean, chapterPaging: boolean,
) {
  useEffect(() => {
    const root = site.current
    if (!root || !enabled) return

    let tween: gsap.core.Timeline | undefined
    let glideFrame = 0, glideY = 0, glideTarget = 0, lastFrameTime = 0
    let lastWheel = -Infinity, lastDirection = 0, wheelDistance = 0, gestureConsumed = false
    let touch: { x: number, y: number, initialY: number, dir: number, landing: ReadingStop | undefined, native: boolean } | undefined
    const blocked = (target: EventTarget | null) => (
      (target instanceof Element && target.closest(nativeScroll) !== null) ||
      (document.getElementById('toc') as HTMLDialogElement | null)?.open === true
    )
    const current = () => geometry.current ?? (geometry.current = measureReading(root))
    const write = (y: number) => window.scrollTo({ top: y, behavior: 'instant' })
    const stopGlide = () => { cancelAnimationFrame(glideFrame); glideFrame = 0 }
    const coast = (time: number) => {
      const weight = 1 - Math.exp(-Math.min(32, Math.max(8, time - lastFrameTime)) / 58)
      lastFrameTime = time
      glideY += (glideTarget - glideY) * weight
      if (Math.abs(glideTarget - glideY) < .65) {
        glideFrame = 0
        write(glideTarget)
      } else {
        write(glideY)
        glideFrame = requestAnimationFrame(coast)
      }
    }
    const glide = (destination: number) => {
      glideTarget = Math.max(0, Math.min(current().max, destination))
      if (!glideFrame && Math.abs(window.scrollY - glideTarget) >= 1) {
        glideY = window.scrollY
        lastFrameTime = performance.now()
        glideFrame = requestAnimationFrame(coast)
      }
    }
    const stopAt = (stops: ReadingStop[], y: number) => {
      let i = 0
      while (i + 1 < stops.length && stops[i + 1].start <= y + 3) i++
      return i
    }
    const neighbor = (stops: ReadingStop[], direction: number, y: number, room: number) => {
      const i = stopAt(stops, y)
      const here = stops[i]
      if (!here) return
      if (direction > 0 && y >= here.end - (i === 0 ? 72 : room)) return stops[i + 1]
      if (direction < 0 && y <= here.start + Math.max(28, room) && i > 0) return stops[i - 1]
    }
    const cancel = () => {
      stopGlide()
      tween?.kill()
      tween = undefined
      delete root.dataset.chapterPaging
    }
    const go = (target: ReadingStop, direction: number) => {
      cancel()
      const now = window.scrollY
      const { max, stops } = current()
      const destination = Math.min(max, target.start)
      if (Math.abs(now - destination) < 3) return
      const midpoint = (direction > 0 ? target.seamMidpoint : stops[stopAt(stops, now)]?.seamMidpoint) ?? -1
      const hasMidpoint = midpoint > Math.min(now, destination) + 44 && midpoint < Math.max(now, destination) - 44
      const travel = { y: now }
      root.dataset.chapterPaging = target.id
      tween = gsap.timeline({
        onComplete: () => {
          tween = undefined
          delete root.dataset.chapterPaging
        },
        onUpdate: () => write(travel.y),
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
      const { stops, height } = current()
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1)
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
      event.preventDefault()
      const y = window.scrollY
      const from = glideFrame ? glideTarget : y
      const next = chapterPaging ? neighbor(stops, direction, y, wheelEndRoom) : undefined
      if (!next) {
        wheelDistance = 0
        const index = stopAt(stops, y)
        const here = stops[index]
        const edge = direction > 0 ? here?.end : here?.start
        const canPage = direction > 0 ? index < stops.length - 1 : index > 0
        if (chapterPaging && canPage && edge !== undefined && direction * (edge - y) > 0 && direction * (from + delta - edge) >= 0) {
          gestureConsumed = true
          glide(edge)
        } else glide(from + delta)
        return
      }
      wheelDistance += Math.abs(delta)
      if (wheelDistance < 20) return
      gestureConsumed = true
      go(next, direction)
    }
    const touchStart = (event: TouchEvent) => {
      cancel()
      touch = undefined
      if (!chapterPaging || event.touches.length !== 1 || blocked(event.target)) return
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
        touch.landing = neighbor(current().stops, touch.dir, touch.initialY, 32)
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
      if (event.key === 'Escape' || event.key === 'Tab') { cancel(); return }
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || blocked(event.target)) return
      if (event.target instanceof Element && event.target.closest('button, a, summary, [role="button"], [role="switch"]')) return
      if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(event.key)) return
      const { height, max } = current()
      const y = glideFrame ? glideTarget : window.scrollY
      if (tween) cancel()
      event.preventDefault()
      const step = Math.max(100, height * .82)
      glide(event.key === 'Home' ? 0 : event.key === 'End' ? max :
        y + (event.key === 'ArrowUp' ? -48 : event.key === 'ArrowDown' ? 48 : event.key === 'PageUp' || (event.key === ' ' && event.shiftKey) ? -step : step))
    }

    window.addEventListener('wheel', wheel, { passive: false })
    if (chapterPaging) {
      window.addEventListener('touchstart', touchStart, { passive: true })
      window.addEventListener('touchmove', touchMove, { passive: false })
      window.addEventListener('touchend', touchEnd, { passive: false })
      window.addEventListener('touchcancel', touchCancel)
    }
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
  }, [site, geometry, enabled, chapterPaging])
}
