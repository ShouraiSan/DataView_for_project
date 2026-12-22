import { chapters } from './data'

export type ReadingStop = { id: string, top: number, bottom: number, start: number, end: number, seamMidpoint: number | undefined }
export type ReadingGeometry = { stops: ReadingStop[], max: number, height: number, mastBottom: number, footerTop: number }

export function measureReading(root: HTMLElement): ReadingGeometry {
  const offset = window.scrollY, height = window.innerHeight
  const max = Math.max(0, document.documentElement.scrollHeight - height)
  const stops = chapters.flatMap(([id], i): ReadingStop[] => {
    const section = document.getElementById(id)
    if (!section) return []
    const box = section.getBoundingClientRect()
    const top = box.top + offset, bottom = box.bottom + offset
    const start = i === 0 ? 0 : Math.max(0, Math.min(max, top - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0)))
    const end = i === 0
      ? Math.max(0, bottom - height)
      : Math.max(start, Math.min(max, bottom - height + 18))
    const seam = i === 0 ? null : section.parentElement?.querySelector('.chapter-seam')?.getBoundingClientRect()
    return [{ id, top, bottom, start, end, seamMidpoint: seam ? seam.top + offset + seam.height / 2 - height * .51 : undefined }]
  })
  return {
    stops, max, height,
    mastBottom: root.querySelector('.mast')?.getBoundingClientRect().bottom ?? 0,
    footerTop: (root.querySelector('.footer')?.getBoundingClientRect().top ?? Infinity) + offset,
  }
}
