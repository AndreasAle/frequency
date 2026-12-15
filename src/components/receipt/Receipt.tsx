import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Plus, Check } from 'lucide-react'
import { COLLECTION } from '../../data/outfits'
import { prefersReduced, useStore } from '../../store/useStore'
import { formatMoney } from '../../utils/money'
import { priceLook } from '../../utils/pricing'
import type { Outfit } from '../../types'

const pad = (n: number) => String(n).padStart(2, '0')

function Barcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
    const out: { x: number; w: number }[] = []; let x = 0
    while (x < 236) { h = (h * 1103515245 + 12345) >>> 0; const w = 1 + (h >>> 16) % 4; out.push({ x, w }); x += w + 1 + ((h >>> 8) % 3) }
    return out
  }, [seed])
  return <svg viewBox="0 0 240 44" className="w-full h-10" role="img" aria-label="Decorative barcode">{bars.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={44} fill="#191919" />)}</svg>
}

export function ReceiptPanel({ outfit, open }: { outfit: Outfit; open: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const sizes = useStore(s => s.sizes)
  const active = useStore(s => s.activeProduct)
  const hover = useStore(s => s.hoverProduct)
  const lines = useStore(s => s.lines)
  const [missing, setMissing] = useState<string[]>([])
  const [flash, setFlash] = useState(0)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  const look = priceLook(outfit)
  const req = outfit.products.filter(p => p.required)
  const chosen = req.filter(p => sizes[p.id]).length
  const inBag = lines.filter(l => outfit.products.some(p => p.id === l.productId)).reduce((s, l) => s + l.qty, 0)

  useLayoutEffect(() => {
    const el = ref.current!; const reduced = prefersReduced(useStore.getState().reducedMotion)
    const rows = el.querySelectorAll('[data-row]'), totals = el.querySelectorAll('[data-totals]')
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      if (open) {
        tl.fromTo(el, { xPercent: window.innerWidth < 720 ? 0 : 14, yPercent: window.innerWidth < 720 ? 18 : 0, opacity: 0, rotate: reduced ? 0 : 0.6 }, { xPercent: 0, yPercent: 0, opacity: 1, rotate: 0, duration: reduced ? 0.01 : 0.9, ease: 'expo.out', delay: reduced ? 0 : 0.35 })
          .fromTo(rows, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: reduced ? 0.01 : 0.45, stagger: reduced ? 0 : 0.07, ease: 'power2.out' }, '-=0.5')
          .fromTo(totals, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: reduced ? 0.01 : 0.4, stagger: reduced ? 0 : 0.08 }, '-=0.1')
      } else tl.to(el, { xPercent: window.innerWidth < 720 ? 0 : 10, yPercent: window.innerWidth < 720 ? 14 : 0, opacity: 0, duration: reduced ? 0.01 : 0.5, ease: 'power3.in' })
    }, ref)
    return () => ctx.revert()
  }, [open, outfit.id])

  useEffect(() => { if (active) ref.current?.querySelector(`[data-row="${active}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [active])

  const addLook = () => {
    const ok = useStore.getState().addLook(outfit.id)
    if (!ok) { setMissing(req.filter(p => !sizes[p.id]).map(p => p.id)); setFlash(f => f + 1) }
    else { setMissing([]); setJustAdded('look'); setTimeout(() => setJustAdded(null), 1600) }
  }

  return (
    <aside ref={ref} aria-label={`Shop outfit ${pad(outfit.no)} ${outfit.name}`}
      className="fixed z-[200] right-0 bottom-0 md:right-6 md:top-[76px] md:bottom-4 w-full md:w-[clamp(380px,34vw,480px)] h-[46dvh] md:h-auto flex flex-col pointer-events-auto opacity-0">
      <div className="receipt flex-1 min-h-0 flex flex-col">
        <div className="overflow-y-auto flex-1 px-5 pt-5 pb-3 no-scrollbar">
          <header className="text-center" data-row="head">
            <div className="cond text-[34px] md:text-[40px]" style={{ lineHeight: .9, fontFamily: 'var(--font-cond)' }}>FREQUENCY<sup className="text-[.45em] align-top">®</sup></div>
            <div className="mono text-muted mt-1">{COLLECTION.drop} — {COLLECTION.name}</div>
            <div className="mono mt-1">Outfit No. {pad(outfit.no)} · {outfit.name}</div>
          </header>
          <ul className="list-none m-0 p-0 mt-3">
            {outfit.products.map(p => {
              const on = active === p.id || hover === p.id
              const sel = sizes[p.id]
              const isMissing = missing.includes(p.id)
              return (
                <li key={p.id} data-row={p.id} className={`dash py-2.5 px-1 -mx-1 transition-colors ${on ? 'row-on' : ''}`}
                  onMouseEnter={() => useStore.getState().setHoverProduct(p.id)} onMouseLeave={() => useStore.getState().setHoverProduct(null)}
                  onClick={() => useStore.getState().setActiveProduct(p.id)}>
                  <div className="flex items-start gap-2 text-[12px] uppercase">
                    <span className="text-muted w-5 shrink-0">{pad(p.index)}</span>
                    <img src={p.image} alt="" className="w-10 h-10 bg-paper object-contain shrink-0" />
                    <div className="flex-1 min-w-0"><div className="font-semibold truncate">{p.name}</div><div className="text-muted text-[10px]">{p.category}{p.required ? '' : ' · optional'}</div></div>
                    <span className="tabular-nums">{formatMoney(p.priceCents)}</span>
                  </div>
                  <div key={isMissing ? flash : 0} className={`flex items-center gap-1 mt-2 pl-7 flex-wrap ${isMissing ? 'shake' : ''}`} role="radiogroup" aria-label={`Size for ${p.name}`}>
                    {p.sizes.map(s => (
                      <button key={s} role="radio" aria-checked={sel === s} className={`min-w-8 h-7 px-1.5 text-[10px] border transition-colors ${sel === s ? 'bg-graphite text-canvas border-graphite' : isMissing ? 'border-red-600 text-red-700' : 'border-[#b9b5a8] hover:border-graphite'}`}
                        onClick={e => { e.stopPropagation(); useStore.getState().setSize(p.id, s); setMissing(m => m.filter(x => x !== p.id)) }}>{s}</button>
                    ))}
                    <button className="ml-auto h-7 px-2 border border-graphite flex items-center gap-1 text-[10px] uppercase hover:bg-acid transition-colors active:scale-95" aria-label={`Add ${p.name} to bag`}
                      onClick={e => { e.stopPropagation(); if (!sel) { setMissing([p.id]); setFlash(f => f + 1); return } useStore.getState().addProduct(p.id, sel); setJustAdded(p.id); setTimeout(() => setJustAdded(null), 1200) }}>
                      {justAdded === p.id ? <><Check size={11} /> Added</> : <><Plus size={11} /> Add</>}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="dash pt-3 text-[12px] uppercase space-y-1">
            <div data-totals className="flex justify-between text-muted"><span>Subtotal</span><span className="tabular-nums">{formatMoney(look.subtotalCents)}</span></div>
            <div data-totals className="flex justify-between text-muted"><span>Full look −10%</span><span className="tabular-nums">−{formatMoney(look.discountCents)}</span></div>
            <div data-totals className="flex justify-between items-baseline pt-1"><span className="text-[22px] md:text-[26px]" style={{ fontFamily: 'var(--font-sans)' }}>Total</span><span className="text-[26px] md:text-[32px] font-medium tabular-nums" style={{ fontFamily: 'var(--font-sans)' }}>{formatMoney(look.totalCents)}</span></div>
          </div>
          <div data-totals className="mt-3 hidden md:block"><Barcode seed={outfit.id} /><div className="mono text-center text-[9px] text-muted mt-1">FQ-{pad(outfit.no)}-{COLLECTION.drop.replace(/\s/g, '')}</div></div>
        </div>
        <div className="px-5 pb-4 pt-2 safe-b bg-[#FAF8F2]">
          <div role="status" className="mono text-[10px] min-h-4 mb-1.5 text-muted">{missing.length ? <span className="text-red-700">Select a size for {missing.map(id => pad(outfit.products.find(p => p.id === id)!.index)).join(', ')}</span> : `${chosen}/${req.length} sizes selected${inBag ? ` · ${inBag} from this outfit in bag` : ''}`}</div>
          <button className="w-full h-12 bg-graphite text-canvas mono text-[12px] tracking-widest hover:bg-black active:scale-[.99] transition flex items-center justify-center gap-2" onClick={addLook} data-cursor="ADD">
            {justAdded === 'look' ? <><Check size={14} /> Added to bag</> : 'Add full look to bag'}
          </button>
        </div>
      </div>
    </aside>
  )
}
