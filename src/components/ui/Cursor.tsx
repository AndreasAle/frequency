import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useStore } from '../../store/useStore'

/** Contextual cursor for fine pointers only; native pointer is kept everywhere. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const xTo = gsap.quickTo(ref.current, 'x', { duration: 0.25, ease: 'power3' }), yTo = gsap.quickTo(ref.current, 'y', { duration: 0.25, ease: 'power3' })
    const move = (e: PointerEvent) => {
      xTo(e.clientX); yTo(e.clientY)
      const t = e.target as HTMLElement
      const s = useStore.getState()
      const m = t.closest?.('[data-model]') as HTMLElement | null
      if (m && !s.detailId && !s.indexOpen) { const i = Number(m.dataset.model); setLabel(s.mode === 'grid' || i === s.activeIndex ? 'VIEW' : 'SELECT'); return }
      const c = t.closest?.('[data-cursor]') as HTMLElement | null
      setLabel(c && !(c.hasAttribute('data-stage') && s.detailId) ? c.dataset.cursor! : '')
    }
    window.addEventListener('pointermove', move); return () => window.removeEventListener('pointermove', move)
  }, [])
  return <div ref={ref} className={`cursor ${label ? 'has-label' : ''}`} aria-hidden><div className="dot" style={{ background: label ? '#191919' : 'transparent', border: label ? 0 : '1px solid #191919', opacity: label ? 1 : 0.6 }}>{label}</div></div>
}
