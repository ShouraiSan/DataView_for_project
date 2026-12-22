import { memo, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapters } from './data'
import './chapter-seam.css'

gsap.registerPlugin(ScrollTrigger)

const joins = [
  ['撕口摊平', '从开场到份额'],
  ['换一把尺', '从份额到人次'],
  ['印上面额', '从人次到票价'],
  ['票面折成看台', '从票价到空间'],
  ['看台亮起', '从空间到时间'],
  ['光在时间里连成线', '从趋势到人潮'],
  ['把时间线卷上唱片', '从人潮到星期'],
  ['沟槽拉直', '从星期到城市'],
  ['城市收向一座园区', '从城市到舞台'],
  ['折回票根', '从舞台到散场'],
] as const

type Point = readonly [number, number]
type Draw = (phase: number, track: number) => Point
const width = 700
const lines = 7
const steps = 64
const x = (t: number) => 28 + (width - 56) * t
const tau = Math.PI * 2
const edges = [-6, 3, -2, 7, -5, 2, -3, 4, -5, 3, 0]
const fold = (t: number) => {
  const p = t * (edges.length - 1)
  const i = Math.min(Math.floor(p), edges.length - 2)
  return edges[i] + (edges[i + 1] - edges[i]) * (p - i)
}
const profiles: Draw[] = [
  (t, k) => [x(t), 38 + 67 * t + (k - 3) * 4 + fold(t) * 2.1],
  (t, k) => {
    const group = Math.floor(k / 2)
    return [x(t) - (k === 6 ? 45 : 0) * t, 30 + group * 23 + k % 2 * 3]
  },
  (t, k) => {
    const span = 1 - .057 * k
    const teeth = Math.sin(t * tau * (20 - k)) > 0 ? 5 : -4
    return [x(t * span), 22 + k * 15 + teeth]
  },
  (t, k) => {
    const y = 37 + k * 12
    return [x(t), y + (k === 0 || k === 6 ? -6 : 9) * (Math.exp(-1000 * (t - .21) ** 2) + Math.exp(-1000 * (t - .79) ** 2))]
  },
  (t, k) => {
    const u = Math.abs(2 * t - 1)
    return [x(t), 19 + k * 13 + (28 - 1.4 * k) * Math.min(1, Math.floor(u * 5.4) / 4)]
  },
  (t, k) => {
    const s = 2 * t - 1
    return [x(t), 70 + (k - 3) * (3.7 + 9 * Math.abs(s)) + 19 * s * s - 23 * s]
  },
  (t, k) => [x(t), 77 + (k - 3) * 5 - 40 * Math.exp(-32 * (t - .34) ** 2) + 12 * Math.exp(-14 * (t - .80) ** 2)],
  (t, k) => {
    // Each trace winds around the center as the flat lines become grooves.
    const a = t * tau - Math.PI
    const r = 22 + k * 7.8
    return [width / 2 + Math.cos(a) * r * 3.7, 69 + Math.sin(a) * r * .79]
  },
  (t, k) => [x(t * [1, .76, .61, .61, .45, .37, .29][k]), 25 + k * 14],
  (t, k) => {
    const roofs = [.28,.46,.66,.82]
    const rise = Math.max(...roofs.map((peak, i) => (1 - Math.min(1, Math.abs(t - peak) * (12 + i))) * [52,35,41,26][i]))
    return [x(t), 64 + k * 9 - rise + fold(t) * .18]
  },
  (t, k) => {
    const press = 1 - Math.pow(Math.sin(t * Math.PI), 2)
    return [x(.12 + t * .76), 70 + (k - 3) * (3.5 + press * 3) + (t - .5) * 8]
  },
]

const sections = profiles.map(profile => Array.from({ length: lines }, (_, track) => Array.from({ length: steps + 1 }, (_, i) => profile(i / steps, track))))
const makePath = (from: Point[], to: Point[], p: number) => {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    d += (i === 0 ? 'M' : 'L') + ((from[i][0] + (to[i][0] - from[i][0]) * p) * 10 | 0) / 10
    d += ' ' + ((from[i][1] + (to[i][1] - from[i][1]) * p) * 10 | 0) / 10
  }
  return d
}
const folio = (index: number) => String(index).padStart(2, '0')
const stills = sections.map(profile => profile.map(path => makePath(path, path, 1)))

export const ChapterSeam = memo(function ChapterSeam({ index, motionOff }: { index: number, motionOff: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const from = sections[index]
  const to = sections[index + 1]

  useEffect(() => {
    const el = root.current, figure = svg.current
    if (!el || !figure || motionOff) return
    const paths = Array.from(figure.querySelectorAll<SVGPathElement>('[data-impression]'))
    const playhead = { value: 0 }
    let painted = -1
    const lastTracks = Array.from({ length: lines }, () => -1)
    const draw = () => {
      const raw = playhead.value
      if (Math.round(raw * 1500) === painted) return
      painted = Math.round(raw * 1500)
      el.style.setProperty('--seam-position', String(raw))
      el.style.setProperty('--seam-glow', String((1 - Math.abs(2 * raw - 1)) * .74))
      el.dataset.seamProgress = raw.toFixed(3)
      for (let i = 0; i < lines; i++) {
        const move = Math.min(1, Math.max(0, (raw - i * .028) / .83))
        if (lastTracks[i] === move) continue
        lastTracks[i] = move
        const eased = move * move * (3 - move * 2)
        paths[i].setAttribute('d', move === 1 ? stills[index + 1][i] : move === 0 ? stills[index][i] : makePath(from[i], to[i], eased))
      }
    }
    let tween: gsap.core.Tween | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      tween = gsap.to(playhead, {
        value: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: { trigger: el, start: 'top 93%', end: 'bottom 28%', scrub: .24, invalidateOnRefresh: true },
      })
      draw()
    }, { rootMargin: '72% 0px' })
    observer.observe(el)
    return () => {
      observer.disconnect()
      tween?.scrollTrigger?.kill()
      tween?.kill()
      el.style.removeProperty('--seam-position')
      el.style.removeProperty('--seam-glow')
      el.dataset.seamProgress = '1.000'
      paths.forEach((path, i) => path.setAttribute('d', stills[index + 1][i]))
    }
  }, [motionOff, from, to, index])

  return <div className="chapter-seam" ref={root} aria-hidden="true" data-seam={index} data-seam-progress="1.000">
    <div className="seam-body">
      <div className="seam-source">
        <span>上一章 / {folio(index)}</span>
        <b>{chapters[index][1]}</b>
      </div>
      <div className="seam-press">
        <svg ref={svg} viewBox="0 0 700 140" preserveAspectRatio="none" focusable="false">
          <path d="M28 18H672M28 70H672M28 122H672" className="seam-rules" vectorEffect="non-scaling-stroke"/>
          {stills[index + 1].map((path, track) => <path key={track} data-impression="" d={path} className={'impression impression-' + track} vectorEffect="non-scaling-stroke"/>)}
        </svg>
        <span className="seam-scan"/>
        <span className="seam-caption">{joins[index][0]}</span>
      </div>
      <div className="seam-destination">
        <span>下一章 / {folio(index + 1)}</span>
        <b>{chapters[index + 1][1]}</b>
      </div>
    </div>
    <span className="seam-serial">{joins[index][1]} <i/> {folio(index + 1)} / 10</span>
  </div>
})
