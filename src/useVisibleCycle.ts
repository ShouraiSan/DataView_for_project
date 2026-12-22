import { useEffect, useRef, useState } from 'react'

export const CHART_HOLD_MS = 5000

export function useVisibleCycle<const T extends readonly [unknown, ...unknown[]]>(steps: T, motionOff: boolean) {
  type Value = T[number]
  const triggerRef = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState<{ value: Value, step: number, manual: boolean }>({
    value: steps[0],
    step: 0,
    manual: false,
  })
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => !document.hidden)
  const finished = reading.manual || reading.step === steps.length - 1
  const armed = inView && pageVisible && !finished && !motionOff

  useEffect(() => {
    const target = triggerRef.current
    if (!target || finished || motionOff) return
    // Skip the sticky mast and, on small screens, the chapter navigation under it.
    const narrow = window.matchMedia('(max-width: 650px)')
    let observer: IntersectionObserver | undefined
    const observe = () => {
      observer?.disconnect()
      setInView(false)
      observer = new IntersectionObserver(([entry]) => {
        setInView(entry.intersectionRatio >= .75)
      }, { rootMargin: narrow.matches ? '-115px 0px -8px' : '-75px 0px -8px', threshold: [.75] })
      observer.observe(target)
    }
    const onVisibility = () => setPageVisible(!document.hidden)
    onVisibility()
    observe()
    narrow.addEventListener('change', observe)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer?.disconnect()
      narrow.removeEventListener('change', observe)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [finished, motionOff])

  useEffect(() => {
    if (!armed) return
    const timer = window.setTimeout(() => {
      if (document.hidden) return
      setReading(current => {
        if (current.manual || current.step === steps.length - 1) return current
        const next = current.step + 1
        return { value: steps[next], step: next, manual: false }
      })
    }, CHART_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [armed, reading.step, steps])

  const select = (value: Value) => setReading(current => ({ ...current, value, manual: true }))
  return { ...reading, select, triggerRef, armed }
}
