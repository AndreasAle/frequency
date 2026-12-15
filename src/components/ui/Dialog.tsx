import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props { open: boolean; onClose: () => void; label: string; side?: 'left' | 'right' | 'center'; children: ReactNode; width?: string; z?: number }

/** Accessible dialog: focus trap, Escape to close, focus restoration, backdrop click. */
export function Dialog({ open, onClose, label, side = 'right', children, width = 'min(440px,100vw)', z = 300 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const prev = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!open) return
    prev.current = document.activeElement as HTMLElement
    const el = ref.current!
    const focusables = () => [...el.querySelectorAll<HTMLElement>('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(n => !n.hasAttribute('disabled'))
    setTimeout(() => (el.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[0] ?? el).focus(), 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev.current?.focus?.() }
  }, [open, onClose])
  const pos = side === 'left' ? 'left-0 top-0 bottom-0' : side === 'right' ? 'right-0 top-0 bottom-0' : 'left-1/2 top-1/2 max-h-[92dvh]'
  const from = side === 'left' ? 'translateX(-102%)' : side === 'right' ? 'translateX(102%)' : 'translate(-50%,-46%) scale(.98)'
  return (
    <div className="fixed inset-0" style={{ zIndex: z, pointerEvents: open ? 'auto' : 'none', visibility: open ? 'visible' : 'hidden', transition: `visibility 0s ${open ? 0 : 0.5}s` }}>
      <div className="absolute inset-0 bg-graphite/25 backdrop-blur-[1px] transition-opacity duration-500" style={{ opacity: open ? 1 : 0 }} onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={`absolute ${pos} bg-canvas border hairline overflow-y-auto flex flex-col`}
        style={{ width, transform: open ? (side === 'center' ? 'translate(-50%,-50%)' : 'none') : from, opacity: side === 'center' ? (open ? 1 : 0) : 1, transition: 'transform .55s cubic-bezier(.16,1,.3,1), opacity .4s' }}>
        <button className="absolute right-3 top-3 z-10 w-8 h-8 grid place-items-center outline-btn !p-0" onClick={onClose} aria-label="Close" data-cursor="CLOSE"><X size={14} /></button>
        {children}
      </div>
    </div>
  )
}
