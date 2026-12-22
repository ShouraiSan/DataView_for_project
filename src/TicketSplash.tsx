import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import './ticket-splash.css'

const key = 'beyond-the-ticket.splash-seen'

export function firstTicket() {
  const hash = window.location.hash
  if ((hash && hash !== '#opening') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  // The animation also works in a local file context without storage access.
  try { return window.sessionStorage.getItem(key) !== 'yes' } catch { return true }
}

export function TicketSplash({ onDone }: { onDone: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const done = useRef(onDone)
  useLayoutEffect(() => { done.current = onDone }, [onDone])
  useLayoutEffect(() => {
    const layer = dialog.current
    if (!layer) return
    layer.showModal()
    try { window.sessionStorage.setItem(key, 'yes') } catch { /* storage may be disabled */ }
    const deadline = window.setTimeout(() => done.current(), 2200)
    const context = gsap.context(() => {
      gsap.timeline({ onComplete: () => done.current() })
        .from('.splash-ticket', { y: 33, rotate: -5, opacity: 0, scale: .96, duration: .43, ease: 'power3.out' }, 0)
        .from('.splash-slug', { y: 9, opacity: 0, stagger: .075, duration: .34, ease: 'power2.out' }, .14)
        .fromTo('.splash-scan', { xPercent: -118 }, { xPercent: 119, duration: .65, ease: 'power2.inOut' }, .20)
        .from('.splash-ticket-status', { scale: 1.18, opacity: 0, duration: .23, ease: 'back.out(1.5)' }, .68)
        .to('.splash-ticket-main', { xPercent: -8, yPercent: -16, rotate: -3, opacity: 0, duration: .50, ease: 'power2.inOut' }, .98)
        .to('.splash-ticket-stub', { xPercent: 21, yPercent: 15, rotate: 8, opacity: 0, duration: .47, ease: 'power2.inOut' }, .98)
        .to('.splash-panel-top', { yPercent: -102, duration: .59, ease: 'power3.inOut' }, .92)
        .to('.splash-panel-bottom', { yPercent: 102, duration: .59, ease: 'power3.inOut' }, .92)
        .to('.splash-frame', { opacity: 0, duration: .30, ease: 'power2.out' }, .96)
    }, layer)
    return () => {
      window.clearTimeout(deadline)
      context.revert()
      if (layer.open) layer.close()
    }
  }, [])

  return <dialog ref={dialog} className="ticket-splash" aria-label="《票根以外》开屏" onCancel={event => { event.preventDefault(); onDone() }}>
    <div className="splash-panel splash-panel-top" aria-hidden="true"/>
    <div className="splash-panel splash-panel-bottom" aria-hidden="true"/>
    <div className="splash-frame">
      <div className="splash-corner splash-corner-top" aria-hidden="true"><b>检票口</b><span>GATE / 00</span></div>
      <div className="splash-corner splash-corner-bottom" aria-hidden="true"><span>VOL. 01</span><b>从看台到舞台前</b></div>
      <button type="button" className="splash-skip" onClick={onDone}>跳过开屏 <span aria-hidden="true">↗</span></button>
    </div>
    <div className="splash-ticket" aria-hidden="true">
      <div className="splash-ticket-main">
        <div className="splash-slug splash-topline"><span>现场音乐 · 入场券</span><span>ADMIT ONE</span></div>
        <div className="splash-slug splash-name">票根以外<span/></div>
        <div className="splash-slug splash-bottomline"><span>BEYOND THE TICKET</span><span>CN / 2025—26</span></div>
        <i className="splash-scan"/>
      </div>
      <div className="splash-ticket-stub">
        <span>TICKET / 00</span>
        <div className="splash-ticket-status">已检票</div>
        <div className="splash-barcode"/>
      </div>
    </div>
  </dialog>
}
